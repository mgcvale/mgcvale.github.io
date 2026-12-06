<script lang="ts">
    import { ProjectEntry } from "../../../service/projectManager.svelte";
    import JurAIProject from "../projects/JurAIProject.svelte";
    import OpensyncProject from "../projects/OpensyncProject.svelte";
    import YamiProject from "../projects/YamiProject.svelte";
    import SculptProject from "$lib/components/projects/SculptProject.svelte";
    import { applicationState } from "../../../stores/applicationStore";
    import ContentList from "$lib/components/ContentList.svelte";

    const projects = [
        new ProjectEntry(0, "Sculpt", "HTTP Framework written in C", "Sculpt", "Framework HTTP escrita em C", "2024-2025", SculptProject),
        new ProjectEntry(1, "JurAI", "AI-Powered jurisprudence helper", "JurAI", "Auxiliador de Jurisptrudência por IA", "2023-2025", JurAIProject),
        new ProjectEntry(2, "Yami", "Social media for food critics", "Yami", "Rede social para críticos culinários", "2025-2026", YamiProject),
        new ProjectEntry(3, "Opensync", "Self-hosted cloud solutions", "Opensync", "Soluções na nuvem auto-hospedadas", "2024-2026", OpensyncProject),
    ];

    let items = $derived(projects.map(project => ({
        id: project.id,
        title: $applicationState.language === "english" ? project.englishName : project.portugueseName,
        description: $applicationState.language === "english" ? project.englishDescription : project.portugueseDescription,
        detail: project.years,
        content: project.content,
    })));
</script>

<ContentList
    title={$applicationState.language === "english"
        ? "Projects"
        : "Projetos"}
    backLabel={$applicationState.language === "english"
        ? "Back to Projects"
        : "Voltar aos Projetos"}
{items} />
