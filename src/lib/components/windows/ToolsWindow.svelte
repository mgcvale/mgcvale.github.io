<script lang="ts">
    import { ToolEntry } from "../../../service/toolManager.svelte";
    import { applicationState } from "../../../stores/applicationStore";
    import type { ContentListItem } from "../ContentList.svelte";
    import ContentList from "../ContentList.svelte";
    import MarkdownRenderer from "../tools/MarkdownRenderer.svelte";

    const tools: ToolEntry[] = [
        new ToolEntry(1, "Markdown", "Markdown Renderer", "Markdown", "Renderizador de Markdown", MarkdownRenderer)
    ];

    let items = $derived(tools.map(tool => ({
        id: tool.id,
        title: $applicationState.language === "english" ? tool.englishName : tool.portugueseName,
        description: $applicationState.language === "english" ? tool.englishDescription : tool.portugueseDescription,
        content: tool.content,
    })));
    
</script>

<ContentList
    title={$applicationState.language === "english"
        ? "Tools"
        : "Ferramentas"}
    backLabel={$applicationState.language === "english"
        ? "Back to tools"
        : "Voltar às ferramentas"}
{items} />
