// Addon N-API per Windows Hello (KeyCredentialManager), usato come secondo fattore.
//
// Contratto (tutte le funzioni restituiscono una Promise, il lavoro gira su un thread del pool):
//   isSupported()                          -> boolean
//   create(name, hwnd?)                    -> { status, publicKey? }   crea/sostituisce la credenziale
//   sign(name, challenge, hwnd?)           -> { status, signature? }   firma deterministica (RSA PKCS#1)
//   remove(name)                           -> undefined
// `status` è uno tra: Success, UserCanceled, NotFound, UserPrefersPassword, SecurityDeviceLocked,
// CredentialAlreadyExists, UnknownError. Gli errori di sistema (HRESULT) rifiutano la Promise.
// `hwnd` è il Buffer di BrowserWindow.getNativeWindowHandle(): serve ad agganciare la finestra
// di Windows Hello all'app (così non compare dietro). Se l'API "ForWindow" non c'è, si ricade
// sulla versione senza finestra.
#include <windows.h>
#include <napi.h>

#include <winrt/Windows.Foundation.h>
#include <winrt/Windows.Security.Credentials.h>
#include <winrt/Windows.Security.Cryptography.h>
#include <winrt/Windows.Storage.Streams.h>
#include <winrt/Windows.UI.h>

#include <cstdint>
#include <cstring>
#include <functional>
#include <memory>
#include <optional>
#include <string>
#include <vector>

using namespace winrt;
using namespace Windows::Security::Credentials;
using namespace Windows::Security::Cryptography;
using namespace Windows::Storage::Streams;

namespace {

const char* StatusName(KeyCredentialStatus s) {
  switch (s) {
    case KeyCredentialStatus::Success: return "Success";
    case KeyCredentialStatus::NotFound: return "NotFound";
    case KeyCredentialStatus::UserCanceled: return "UserCanceled";
    case KeyCredentialStatus::UserPrefersPassword: return "UserPrefersPassword";
    case KeyCredentialStatus::CredentialAlreadyExists: return "CredentialAlreadyExists";
    case KeyCredentialStatus::SecurityDeviceLocked: return "SecurityDeviceLocked";
    default: return "UnknownError";
  }
}

std::wstring ToWide(const std::string& utf8) {
  if (utf8.empty()) return L"";
  int n = MultiByteToWideChar(CP_UTF8, 0, utf8.data(), (int)utf8.size(), nullptr, 0);
  std::wstring out(n, L'\0');
  MultiByteToWideChar(CP_UTF8, 0, utf8.data(), (int)utf8.size(), out.data(), n);
  return out;
}

// Legge l'HWND dal Buffer di getNativeWindowHandle() (8 byte su x64).
std::optional<uint64_t> ReadHwnd(const Napi::Value& v) {
  if (!v.IsBuffer()) return std::nullopt;
  auto buf = v.As<Napi::Buffer<uint8_t>>();
  if (buf.Length() < sizeof(uint64_t)) return std::nullopt;
  uint64_t h = 0;
  std::memcpy(&h, buf.Data(), sizeof(h));
  return h ? std::optional<uint64_t>(h) : std::nullopt;
}

std::vector<uint8_t> ToBytes(IBuffer const& b) {
  com_array<uint8_t> arr;
  CryptographicBuffer::CopyToByteArray(b, arr);
  return std::vector<uint8_t>(arr.begin(), arr.end());
}

// Esegue `work` su un thread del pool e risolve la Promise con ciò che `done` costruisce.
class Job : public Napi::AsyncWorker {
 public:
  Job(Napi::Env env, std::function<void()> work, std::function<Napi::Value(Napi::Env)> done)
      : Napi::AsyncWorker(env), deferred_(Napi::Promise::Deferred::New(env)),
        work_(std::move(work)), done_(std::move(done)) {}
  Napi::Promise Promise() { return deferred_.Promise(); }

 protected:
  void Execute() override {
    try {
      init_apartment();  // MTA; chiamate ripetute sullo stesso thread sono innocue
      work_();
    } catch (hresult_error const& e) {
      char msg[64];
      snprintf(msg, sizeof(msg), "HRESULT 0x%08X", (unsigned)e.code().value);
      SetError(std::string(msg) + ": " + to_string(e.message()));
    } catch (std::exception const& e) {
      SetError(e.what());
    }
  }
  void OnOK() override { deferred_.Resolve(done_(Env())); }
  void OnError(Napi::Error const& e) override { deferred_.Reject(e.Value()); }

 private:
  Napi::Promise::Deferred deferred_;
  std::function<void()> work_;
  std::function<Napi::Value(Napi::Env)> done_;
};

Napi::Object StatusObject(Napi::Env env, const char* status) {
  auto o = Napi::Object::New(env);
  o.Set("status", status);
  return o;
}

Napi::Value IsSupported(const Napi::CallbackInfo& info) {
  auto supported = std::make_shared<bool>(false);
  auto* job = new Job(
      info.Env(), [supported] { *supported = KeyCredentialManager::IsSupportedAsync().get(); },
      [supported](Napi::Env env) -> Napi::Value { return Napi::Boolean::New(env, *supported); });
  auto p = job->Promise();
  job->Queue();
  return p;
}

Napi::Value Create(const Napi::CallbackInfo& info) {
  auto env = info.Env();
  if (info.Length() < 1 || !info[0].IsString()) {
    Napi::TypeError::New(env, "create(name: string, hwnd?: Buffer)").ThrowAsJavaScriptException();
    return env.Undefined();
  }
  std::wstring name = ToWide(info[0].As<Napi::String>().Utf8Value());
  auto hwnd = info.Length() > 1 ? ReadHwnd(info[1]) : std::nullopt;
  struct R { KeyCredentialStatus status = KeyCredentialStatus::UnknownError; std::vector<uint8_t> pub; };
  auto r = std::make_shared<R>();
  auto* job = new Job(
      env,
      [name, hwnd, r] {
        KeyCredentialRetrievalResult res{nullptr};
        bool done = false;
        if (hwnd) {
          try {
            Windows::UI::WindowId w{*hwnd};
            res = KeyCredentialManager::RequestCreateForWindowAsync(
                      w, name, KeyCredentialCreationOption::ReplaceExisting).get();
            done = true;
          } catch (hresult_error const&) { /* API "ForWindow" assente: ripiego */ }
        }
        if (!done) res = KeyCredentialManager::RequestCreateAsync(name, KeyCredentialCreationOption::ReplaceExisting).get();
        r->status = res.Status();
        if (r->status == KeyCredentialStatus::Success) r->pub = ToBytes(res.Credential().RetrievePublicKey());
      },
      [r](Napi::Env e) -> Napi::Value {
        auto o = StatusObject(e, StatusName(r->status));
        if (!r->pub.empty()) o.Set("publicKey", Napi::Buffer<uint8_t>::Copy(e, r->pub.data(), r->pub.size()));
        return o;
      });
  auto p = job->Promise();
  job->Queue();
  return p;
}

Napi::Value Sign(const Napi::CallbackInfo& info) {
  auto env = info.Env();
  if (info.Length() < 2 || !info[0].IsString() || !info[1].IsBuffer()) {
    Napi::TypeError::New(env, "sign(name: string, challenge: Buffer, hwnd?: Buffer)").ThrowAsJavaScriptException();
    return env.Undefined();
  }
  std::wstring name = ToWide(info[0].As<Napi::String>().Utf8Value());
  auto cb = info[1].As<Napi::Buffer<uint8_t>>();
  std::vector<uint8_t> challenge(cb.Data(), cb.Data() + cb.Length());
  auto hwnd = info.Length() > 2 ? ReadHwnd(info[2]) : std::nullopt;
  struct R { KeyCredentialStatus status = KeyCredentialStatus::UnknownError; std::vector<uint8_t> sig; };
  auto r = std::make_shared<R>();
  auto* job = new Job(
      env,
      [name, challenge, hwnd, r] {
        auto open = KeyCredentialManager::OpenAsync(name).get();
        if (open.Status() != KeyCredentialStatus::Success) { r->status = open.Status(); return; }
        auto cred = open.Credential();
        auto data = CryptographicBuffer::CreateFromByteArray(array_view<const uint8_t>(challenge.data(), (uint32_t)challenge.size()));
        KeyCredentialOperationResult res{nullptr};
        bool done = false;
        if (hwnd) {
          if (auto withWindow = cred.try_as<IKeyCredentialWithWindow>()) {
            try {
              Windows::UI::WindowId w{*hwnd};
              res = withWindow.RequestSignForWindowAsync(w, data).get();
              done = true;
            } catch (hresult_error const&) { /* ripiego */ }
          }
        }
        if (!done) res = cred.RequestSignAsync(data).get();
        r->status = res.Status();
        if (r->status == KeyCredentialStatus::Success) r->sig = ToBytes(res.Result());
      },
      [r](Napi::Env e) -> Napi::Value {
        auto o = StatusObject(e, StatusName(r->status));
        if (!r->sig.empty()) o.Set("signature", Napi::Buffer<uint8_t>::Copy(e, r->sig.data(), r->sig.size()));
        return o;
      });
  auto p = job->Promise();
  job->Queue();
  return p;
}

Napi::Value Remove(const Napi::CallbackInfo& info) {
  auto env = info.Env();
  if (info.Length() < 1 || !info[0].IsString()) {
    Napi::TypeError::New(env, "remove(name: string)").ThrowAsJavaScriptException();
    return env.Undefined();
  }
  std::wstring name = ToWide(info[0].As<Napi::String>().Utf8Value());
  auto* job = new Job(
      env, [name] { KeyCredentialManager::DeleteAsync(name).get(); },
      [](Napi::Env e) -> Napi::Value { return e.Undefined(); });
  auto p = job->Promise();
  job->Queue();
  return p;
}

Napi::Object Init(Napi::Env env, Napi::Object exports) {
  exports.Set("isSupported", Napi::Function::New(env, IsSupported));
  exports.Set("create", Napi::Function::New(env, Create));
  exports.Set("sign", Napi::Function::New(env, Sign));
  exports.Set("remove", Napi::Function::New(env, Remove));
  return exports;
}

}  // namespace

NODE_API_MODULE(win_hello, Init)
