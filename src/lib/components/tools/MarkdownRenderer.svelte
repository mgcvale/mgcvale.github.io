<script lang="ts">
    import { Download, Upload } from "lucide-svelte";
    import { marked } from "marked";
    import DOMPurify from "dompurify";
    import { browser } from "$app/environment";
    import { applicationState } from "../../../stores/applicationStore";
    import { onMount } from "svelte";

    let rendering = $state(false);
    let mdContent = $state(localStorage.getItem("mdContent") || "");
    let fileName = $state(localStorage.getItem("mdFilename") || "untitled.md");
    let dragDepth = $state(0);
    let error = $state("");

    onMount(() => {
        
    });

    const translations = {
        english: {
            edit: "Edit", preview: "Preview", filename: "Filename", export: "Export Markdown",
            editor: "Markdown source", placeholder: "Start writing, or drop a .md file here",
            empty: "Your preview will appear here.", drop: "Drop your Markdown file",
            replace: "Replace the current document with", invalid: "Drop a single .md or .markdown file.",
            failed: "The file could not be read. Try dropping it again.",
            saveError: "Could not save your draft. Export it to keep a copy."
        },
        portuguese: {
            edit: "Editar", preview: "Visualizar", filename: "Nome do arquivo", export: "Exportar Markdown",
            editor: "Código Markdown", placeholder: "Escreva ou solte um arquivo .md aqui",
            empty: "A prévia do documento aparecerá aqui.", drop: "Solte seu arquivo Markdown",
            replace: "Substituir o documento atual por", invalid: "Solte apenas um arquivo .md ou .markdown.",
            failed: "Não foi possível ler o arquivo. Tente soltá-lo novamente.",
            saveError: "Não foi possível salvar seu arquivo. Exporte-o para ter uma cópia."

        },
    };
    let labels = $derived(translations[$applicationState.language === "english" ? "english" : "portuguese"]);
    let html = $derived(browser && rendering
        ? DOMPurify.sanitize(marked.parse(mdContent, { async: false }), { USE_PROFILES: { html: true } })
        : "");

    function exportMarkdown() {
        const name = fileName.trim() || "untitled.md";
        const url = URL.createObjectURL(new Blob([mdContent], { type: "text/markdown;charset=utf-8" }));
        const link = document.createElement("a");
        link.href = url;
        link.download = /\.(md|markdown)$/i.test(name) ? name : `${name}.md`;
        link.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
    }

    function onDragEnter(event: DragEvent) {
        if (!event.dataTransfer?.types.includes("Files")) return;
        event.preventDefault();
        dragDepth++;
    }

    function onDragOver(event: DragEvent) {
        if (!event.dataTransfer?.types.includes("Files")) return;
        event.preventDefault();
        event.dataTransfer.dropEffect = "copy";
    }

    async function onDrop(event: DragEvent) {
        if (!event.dataTransfer?.types.includes("Files")) return;
        event.preventDefault();
        dragDepth = 0;
        error = "";
        const files = event.dataTransfer.files;
        if (files.length !== 1 || !/\.(md|markdown)$/i.test(files[0].name)) {
            error = labels.invalid;
            return;
        }
        const file = files[0];
        try {
            const content = await file.text();
            if (mdContent.length && !window.confirm(`${labels.replace} “${file.name}”?`)) return;
            mdContent = content;
            fileName = file.name;
        } catch (cause) {
            console.error("Could not import Markdown file", cause);
            error = labels.failed;
        }
    }

    function saveState() {
        try {
            localStorage.setItem("mdContent", mdContent);
            localStorage.setItem("mdFilename", fileName);
        } catch (cause) {
            console.error("Could not save markdown draft", cause);
            error = labels.saveError;
        }
    }

    onMount(() => {
        const interval = setInterval(saveState, 300);

        return () => clearInterval(interval);
    });

</script>

<svelte:document
    onvisibilitychange={() => {
        if (document.visibilityState === "hidden") saveState();
    }}
/>

<!-- File drops are also supported over the editor and toolbar. -->
<!-- svelte-ignore a11y_no_static_element_interactions -->
<section class="markdown-tool relative h-full min-h-0 w-full overflow-hidden rounded-lg border border-neutral-200 bg-white text-neutral-700 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200" aria-label="Markdown"
    ondragenter={onDragEnter} ondragover={onDragOver}
    ondragleave={() => dragDepth = Math.max(0, dragDepth - 1)} ondrop={onDrop}>
    <div class="absolute inset-x-2 top-2 z-20 flex items-center justify-between gap-2 rounded-lg border border-neutral-200 bg-white/80 px-2 py-1 font-[Manrope] text-xs shadow-sm backdrop-blur-sm dark:border-neutral-700 dark:bg-neutral-800/80">
        <div class="flex shrink-0 items-center gap-0.5" role="group" aria-label="Markdown">
            <button type="button" class="cursor-pointer rounded-lg px-2 py-1 text-neutral-500 transition-colors hover:bg-neutral-500/10 hover:text-neutral-800 aria-pressed:bg-white aria-pressed:text-neutral-800 aria-pressed:shadow-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-500 dark:text-neutral-400 dark:hover:text-neutral-100 dark:aria-pressed:bg-neutral-900 dark:aria-pressed:text-neutral-100" aria-pressed={!rendering}
                onclick={() => rendering = false}>{labels.edit}</button>
            <button type="button" class="cursor-pointer rounded-lg px-2 py-1 text-neutral-500 transition-colors hover:bg-neutral-500/10 hover:text-neutral-800 aria-pressed:bg-white aria-pressed:text-neutral-800 aria-pressed:shadow-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-500 dark:text-neutral-400 dark:hover:text-neutral-100 dark:aria-pressed:bg-neutral-900 dark:aria-pressed:text-neutral-100" aria-pressed={rendering}
                onclick={() => rendering = true}>{labels.preview}</button>
        </div>
        <div class="flex min-w-0 basis-56 items-center justify-end gap-1">
            <input type="text" class="focus:outline-none min-w-0 w-full rounded border-0 bg-transparent px-1 py-1 text-right text-ellipsis hover:bg-neutral-500/10 focus:bg-neutral-500/10" aria-label={labels.filename} title={labels.filename}
                bind:value={fileName} onblur={() => fileName = fileName.trim() || "untitled.md"}
                spellcheck="false" />
            <button type="button" class="grid size-8 shrink-0 cursor-pointer place-items-center rounded-full text-neutral-500 hover:bg-neutral-500/10 hover:text-neutral-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-neutral-400 dark:text-neutral-400 dark:hover:text-neutral-100" aria-label={labels.export} title={labels.export}
                onclick={exportMarkdown}><Download size={17} strokeWidth={1.6} /></button>
        </div>
    </div>

    {#if rendering}
        <!-- Keep the scrollable preview keyboard accessible. -->
        <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
        <div class="document absolute inset-0 box-border block h-full min-h-0 w-full overflow-auto overscroll-contain bg-transparent px-[clamp(1rem,2%,1.5rem)] pb-10 pt-16 preview break-words font-[Manrope] text-base leading-relaxed" role="region" aria-label={labels.preview} tabindex="0">
            {#if mdContent.trim()}
                {@html html}
            {:else}
                <p class="text-sm text-neutral-500 dark:text-neutral-400">{labels.empty}</p>
            {/if}
        </div>
    {:else}
        <textarea class="document absolute inset-0 box-border block h-full min-h-0 w-full overflow-auto overscroll-contain bg-transparent px-[clamp(1rem,2%,1.5rem)] pb-10 pt-16 resize-none border-0 font-mono text-sm leading-[1.85] outline-none placeholder:text-neutral-500 dark:placeholder:text-neutral-400" aria-label={labels.editor} bind:value={mdContent}
            placeholder={labels.placeholder} spellcheck="false"></textarea>
    {/if}

    {#if dragDepth > 0}
        <div class="pointer-events-none absolute inset-2 z-30 flex flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed border-neutral-400 bg-white/80 font-[Manrope] text-sm backdrop-blur-sm dark:bg-neutral-800/80"><Upload size={28} strokeWidth={1.5} /><span>{labels.drop}</span></div>
    {/if}
    {#if error}<div class="absolute inset-x-4 bottom-4 z-30 rounded-xl border border-neutral-200 bg-white px-4 py-2.5 text-sm dark:border-neutral-700 dark:bg-neutral-900" role="alert">{error}</div>{/if}
</section>


<!-- :global use here to style the editor's native styles -->
<style>
    .markdown-tool {
        --ink: #404040;
        --muted: #737373;
        --line: #e5e5e5;
    }
    :global(.dark) .markdown-tool {
        --ink: #e5e5e5;
        --muted: #a3a3a3;
        --line: #404040;
    }
    .document { scrollbar-width: thin; scrollbar-color: var(--line) transparent; }
    .preview :global(> :first-child) { margin-top: 0; }
    .preview :global(h1), .preview :global(h2), .preview :global(h3), .preview :global(h4), .preview :global(h5), .preview :global(h6) { margin: 1.5em 0 .6em; padding: 0; color: var(--ink); font-weight: 650; line-height: 1.3; }
    .preview :global(h1) { font-size: 2rem; }
    .preview :global(h2) { font-size: 1.5rem; }
    .preview :global(h3) { font-size: 1.25rem; }
    .preview :global(p), .preview :global(ul), .preview :global(ol), .preview :global(blockquote), .preview :global(pre), .preview :global(table) { margin: 1rem 0; }
    .preview :global(ul) { list-style: disc; padding-left: 1.5rem; }
    .preview :global(ol) { list-style: decimal; padding-left: 1.5rem; }
    .preview :global(blockquote) { border-left: 3px solid var(--line); padding-left: 1rem; color: var(--muted); }
    .preview :global(code) { padding: .15em .35em; border-radius: .25rem; background: rgb(115 115 115 / 10%); font-size: .88em; }
    .preview :global(pre) { overflow: auto; padding: 1rem; border-radius: .5rem; background: rgb(115 115 115 / 8%); }
    .preview :global(pre code) { padding: 0; background: none; }
    .preview :global(a) { color: #3b82f6; text-decoration: underline; text-underline-offset: 3px; }
    .preview :global(img) { max-width: 100%; height: auto; border-radius: .5rem; }
    .preview :global(table) { display: block; max-width: 100%; overflow: auto; border-collapse: collapse; }
    .preview :global(th), .preview :global(td) { padding: .5rem .75rem; border: 1px solid var(--line); text-align: left; }
    .preview :global(hr) { margin: 2rem 0; border: 0; border-top: 1px solid var(--line); }
</style>
