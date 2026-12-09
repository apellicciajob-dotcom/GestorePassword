// Punto d'ingresso del core indipendente dalla piattaforma.
export type * from './ports';
export type * from './api';
export * from './crypto/errors';
export * from './crypto/vault';
export * from './crypto/backup';
export * from './vault/model';
export * from './vault/types';
export * from './vault/expiry';
export * from './sites';
export * from './icons';
export * from './audit';
export * from './passphrase';
export { WORDLIST_IT } from './wordlist-it';
export * from './csv';
export * from './strength';
export * from './generator';
export * from './settings';
export { formatRecoveryKey, parseRecoveryKey, generateRecoveryKey } from './crypto/recoveryKey';
