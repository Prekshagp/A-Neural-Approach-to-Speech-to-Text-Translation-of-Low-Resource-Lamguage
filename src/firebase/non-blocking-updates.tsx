'use client';
    
import {
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  CollectionReference,
  DocumentReference,
  SetOptions,
  FirestoreError,
} from 'firebase/firestore';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

/**
 * Initiates a setDoc operation for a document reference.
 * Does NOT await the write operation internally but returns a promise that resolves on success or rejects with a contextual error.
 */
export function setDocumentNonBlocking(docRef: DocumentReference, data: any, options: SetOptions): Promise<void> {
  return new Promise((resolve, reject) => {
    setDoc(docRef, data, options)
      .then(resolve)
      .catch((error: FirestoreError) => {
        const permissionError = new FirestorePermissionError({
          path: docRef.path,
          operation: options && ('merge' in options || 'mergeFields' in options) ? 'update' : 'create',
          requestResourceData: data,
        });
        errorEmitter.emit('permission-error', permissionError);
        reject(permissionError);
      });
  });
}

/**
 * Initiates an addDoc operation for a collection reference.
 * Does NOT await the write operation internally but returns a promise that resolves with the new doc ref or rejects with a contextual error.
 */
export function addDocumentNonBlocking(colRef: CollectionReference, data: any): Promise<DocumentReference> {
  return new Promise((resolve, reject) => {
    addDoc(colRef, data)
      .then(resolve)
      .catch((error: FirestoreError) => {
        const permissionError = new FirestorePermissionError({
          path: colRef.path,
          operation: 'create',
          requestResourceData: data,
        });
        errorEmitter.emit('permission-error', permissionError);
        reject(permissionError);
      });
  });
}

/**
 * Initiates an updateDoc operation for a document reference.
 * Does NOT await the write operation internally but returns a promise that resolves on success or rejects with a contextual error.
 */
export function updateDocumentNonBlocking(docRef: DocumentReference, data: any): Promise<void> {
  return new Promise((resolve, reject) => {
    updateDoc(docRef, data)
      .then(resolve)
      .catch((error: FirestoreError) => {
        const permissionError = new FirestorePermissionError({
          path: docRef.path,
          operation: 'update',
          requestResourceData: data,
        });
        errorEmitter.emit('permission-error', permissionError);
        reject(permissionError);
      });
  });
}

/**
 * Initiates a deleteDoc operation for a document reference.
 * Does NOT await the write operation internally but returns a promise that resolves on success or rejects with a contextual error.
 */
export function deleteDocumentNonBlocking(docRef: DocumentReference): Promise<void> {
  return new Promise((resolve, reject) => {
    deleteDoc(docRef)
      .then(resolve)
      .catch((error: FirestoreError) => {
        const permissionError = new FirestorePermissionError({
          path: docRef.path,
          operation: 'delete',
        });
        errorEmitter.emit('permission-error', permissionError);
        reject(permissionError);
      });
  });
}
