<script lang="ts">
    import "/src/style/main.scss";
    import { Footer, Header, Window, GridPattern } from '$lib/components';
    import { appMetadata } from '../stores/metadataStore';
    import { windowController } from "../service/windowController.svelte.js";
    import { windowManager } from "../service/windowManager.svelte.js";

    import {onMount} from "svelte";
    import Modal from "$lib/components/Modal.svelte";
    import {modalStore} from "../stores/modalStore";
    import TouchscreenWarningModal from "$lib/components/TouchscreenWarningModal.svelte";
    import { applicationState} from "../stores/applicationStore";
    import Snackbar from "$lib/components/Snackbar.svelte";
    import { snackbarStore } from "../stores/snackbarStore";
    import NotificationSnackbar from "$lib/components/NotificationSnackbar.svelte";
    import { englishWindows, windowNames } from "../data/windows";
    import { widgetManager } from "../service/widgetManager.svelte";
    import { englishWidgets, widgetNames } from "../data/widgets";
    import BaseWidget from "$lib/components/widget/BaseWidget.svelte";
    import ContextMenu from "$lib/components/ContextMenu.svelte";
    import { contextMenuEntries } from "../data/context_menu";

    let header: HTMLElement | undefined = $state();
    let footer: HTMLElement | undefined = $state();
    let desktop: HTMLElement | undefined = $state();
    let isMobile = $state(false);
    let oldAppLang = $applicationState.language;
    let hasFullscreenWindow = $derived(windowManager.getWindowlist().some(
        window => window.open && !window.minimized && window.fullscreen
    ));

    onMount(() => {
        windowController.initialize(window);

        const onresize = () => {
            isMobile = window.innerWidth < 768;
            if (header === undefined || footer == undefined) {
                console.error("Error calculating fullscreen size");
                return;
            }

            const headerStyle = window.getComputedStyle(header);
            const headerMargin = parseInt(headerStyle.marginTop) + parseInt(headerStyle.marginBottom);

            appMetadata.update((metadata) => ({
                fullscreenCoords: {
                    x: 0,
                    y: header!.offsetHeight + headerMargin
                },
                fullscreenSize: {
                    x: window.innerWidth,
                    y: window.innerHeight - header!.offsetHeight - headerMargin
                }
            }));
        }
        window.addEventListener("resize", onresize);
        onresize();

        // check for touchscreens, and display a warning in case
        if (window.matchMedia("(pointer: coarse)").matches) {
            applicationState.update(state => ({
                ...state,
                isTouchscreen: true,
            }));
            if (localStorage.getItem("dontWarnTouchscreen") === null) {
                modalStore.set(TouchscreenWarningModal);
            }
        }

        return () => {
            window.removeEventListener("resize", onresize);
        }

    });

    applicationState.subscribe(newState => {
        if (newState.language === oldAppLang) return;
        oldAppLang = newState.language;

        if (oldAppLang === "english") {
            snackbarStore.set({
                component: NotificationSnackbar,
                props: {
                    notif: "Language set to english",
                }
            });
            setEnglish();
        } else {
            snackbarStore.set({
                component: NotificationSnackbar,
                props: {
                    notif: "Idioma mudado para português",
                }
            });
            setPortuguese();
        }
    });

    function setPortuguese() {
        windowManager.updateAllWindows(window => {
            window.name = windowNames[window.id as keyof typeof windowNames].portuguese.name;
            window.smallName = windowNames[window.id as keyof typeof windowNames].portuguese.smallName;
            return window;
        });
    }

    function setEnglish() {
        windowManager.updateAllWindows(window => {
            window.name = windowNames[window.id as keyof typeof windowNames].english.name;
            window.smallName = windowNames[window.id as keyof typeof windowNames].english.smallName;
            return window;
        });
    }

    englishWindows.forEach(w => windowManager.addWindow(w));
    if ($applicationState.language === "portuguese") {
        setPortuguese();
    }

    englishWidgets.forEach(w => widgetManager.addWidget(w));

    let contextMenuOpen = $state(false);
    let contextMenuX = $state(0);
    let contextMenuY = $state(0);

    function onContextMenu(event: MouseEvent) {
        if (event.defaultPrevented || (
            event.target !== desktop &&
            event.target !== document.body &&
            event.target !== document.documentElement
        )) return;

        event.preventDefault();
        contextMenuX = event.clientX;
        contextMenuY = event.clientY;
        contextMenuOpen = true;
    }

    //console.log(windowManager.getWindowlist());
    //console.log(windowManager.getWindowlist().length);
</script>
<svelte:window oncontextmenu={onContextMenu} />

<Header bind:ref={header} hidden={hasFullscreenWindow}></Header>
<main bind:this={desktop}>
    {#each windowManager.getWindowlist() as window}
        {#if window.open}
            <Window name={window.name} bind:minimized={window.minimized}
                bind:fullscreen={window.fullscreen}
                bind:zIndex={window.zIndex}
                onclick={() => windowManager.windowClicked(window)}
                close={() => windowManager.closeWindow(window)}
            >
                <window.component/>
            </Window>
        {/if}
    {/each}
    <GridPattern
        className="background -z-50 fixed"
        x={0}
        y={0}
        width={50}
        height={40}
        fillColor="rgb(156 163 175 / 0.3)"
    />
    <Modal />
    <Snackbar />
    {#if !isMobile}
        {#each widgetManager.getWidgetList() as widget}
            {#if widget.open}
            {@const names = widgetNames[widget.id as keyof typeof widgetNames]}
                {@const position = isMobile
                    ? { ...widget.position, anchor: 'top-left' as const, y: $appMetadata.fullscreenCoords.y + widget.position.y }
                    : widget.position}
            <BaseWidget name={names?.[$applicationState.language === 'english' ? 'english' : 'portuguese'] ?? widget.name} pos={position} posMinimized={position} onClose={() => widgetManager.closeWidget(widget)}>
                    <widget.component />
                </BaseWidget>
            {/if}
        {/each}
    {/if}

</main>
<ContextMenu entries={contextMenuEntries} bind:open={contextMenuOpen} x={contextMenuX} y={contextMenuY} />

<Footer bind:ref={footer} hidden={hasFullscreenWindow}></Footer>
