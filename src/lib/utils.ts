import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import type { Snippet } from 'svelte';

export function cn(...inputs: ClassValue[]) {
	return twMerge(clsx(inputs));
}

// Types for shadcn-svelte components
export type WithElementRef<T, U extends HTMLElement = HTMLElement> = T & {
	ref?: U | null;
};

export type WithoutChildren<T> = T & { children?: never };
export type WithoutChildrenOrChild<T> = T & { children?: never; child?: never };

export type WithChild<T, U extends Snippet = Snippet> = Omit<T, 'children'> & {
	child?: U;
	children?: never;
};
