<script lang="ts">
    import FloatingDockDesktop from "$lib/components/FloatingDockDesktop.svelte";
    import type {DockItem} from "$lib/types";
    import { Languages, SwatchBook } from 'lucide-svelte';
    import MobileLauncher from "$lib/components/MobileLauncher.svelte";
    import { applicationState } from "$lib/../stores/applicationStore";

    let { ref = $bindable(), hidden = false } = $props();

    let items: DockItem[] = $state([
        {
            id: 128,
            icon: SwatchBook,
            href: "#",
            title: "Change theme",
            smallTitle: "Theme",
            action: changeTheme,
        },
        {
            id: 129,
            icon: Languages,
            href: "#",
            title: "Change language",
            smallTitle: "language",
            action: () => {
                if ($applicationState.language === "english") {
                    $applicationState.language = "portuguese";
                } else {
                    $applicationState.language = "english";
                }
            }
        }
    ]);

    $effect(() => {
        switch ($applicationState.language) {
            case "english":
                items[0].title = "Change Theme";
                items[0].smallTitle = "Theme";
                items[1].title = "Change language";
                items[1].smallTitle = "Language";
                break;
            case "portuguese":
                items[0].title = "Trocar Tema";
                items[0].smallTitle = "Tema";
                items[1].title = "Trocar idioma";
                items[1].smallTitle = "Idioma";
        }
    })

    function changeTheme() {
        if (document.querySelector("html")?.classList.contains("dark")) {
            document.querySelector("html")?.classList.remove("dark");
            localStorage.setItem("theme", "light");
        } else {
            document.querySelector("html")?.classList.add("dark");
            localStorage.setItem("theme", "dark");
        }
    }
</script>

<footer bind:this={ref} id="footer" class:invisible={hidden} class:opacity-0={hidden} inert={hidden} class="transition-[opacity,visibility] duration-200 motion-reduce:transition-none fixed w-full flex justify-center align-middle bottom-0 my-4 pointer-events-none" style="z-index: 999">
    {#if !$applicationState.isTouchscreen}
        <FloatingDockDesktop bind:items={items} className={"drop-shadow-md dock-desktop pointer-events-auto"}/>
    {/if}
</footer>
{#if $applicationState.isTouchscreen && !hidden}
    <MobileLauncher bind:items={items} />
{/if}

<style lang="scss">

</style>
