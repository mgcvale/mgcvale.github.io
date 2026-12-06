import type { Component } from 'svelte';

export class ToolEntry {
    id: number;
    englishName: string;
    portugueseName: string;
    englishDescription: string;
    portugueseDescription: string;
    content: Component;

    public constructor(id: number, englishName: string, englishDescription: string, portugueseName: string, portugueseDescription: string, content: Component) {
        this.id = id;
        this.englishName = englishName;
        this.englishDescription = englishDescription;
        this.portugueseDescription = portugueseDescription;
        this.portugueseName = portugueseName;
        this.content = content;
    }
}