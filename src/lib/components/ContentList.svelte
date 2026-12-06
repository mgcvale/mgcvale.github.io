<script module lang="ts">
    import type { Component } from "svelte";

    export type ContentListItem = {
        id: string | number;
        title: string;
        description?: string;
        detail?: string;
        content: Component;
    };
</script>

<script lang="ts">
    import { fly, fade } from "svelte/transition";
    import { expoInOut, expoOut } from "svelte/easing";
    import { ChevronLeft } from "lucide-svelte";

    let { title, backLabel, items }: {
        title: string;
        backLabel: string;
        items: ContentListItem[];
    } = $props();

    let isContentOpen = $state(false);
    let isListOpen = $state(true);
    let showItems = $state(true);
    let CurrentContent: Component | null = $state(null);
    let visibleItems = $derived(showItems ? items : []);

    // start the next view slightly before the outgoing animation finishes.
    const LIST_TRANSITION_DURATION = 800;
    const LIST_TRANSITION_DELAY = 100;
    const LIST_TRANSITION_DELAY_ANTICIPATION = 30;
    const CONTENT_TRANSITION_DURATION = 1000;
    const TRANSITION_UPDATE_ANTICIPATION = 200;
</script>

<article class={isContentOpen ? "h-full min-h-0" : ""}>
   {#if isListOpen}
        {#if visibleItems.length != 0}
        <h1 out:fade={{duration: LIST_TRANSITION_DURATION, easing: expoInOut}}
            in:fade={{duration: LIST_TRANSITION_DURATION, easing: expoInOut, delay: 200}}
        >
            {title}
        </h1>
        {/if}
        <div class="min-h-full my-20 flex flex-col justify-center align-middle px-4 content-list">
            {#each visibleItems as item, index (item.id)}
                <button onclick={() => {
                        setTimeout(() => {
                            isListOpen = false;
                            isContentOpen = true;
                        }, items.length * (LIST_TRANSITION_DELAY - LIST_TRANSITION_DELAY_ANTICIPATION) + LIST_TRANSITION_DURATION - TRANSITION_UPDATE_ANTICIPATION);
                        CurrentContent = item.content;
                        showItems = false;
                    }}
                    out:fly={{ y: 50, duration: LIST_TRANSITION_DURATION, delay: (items.length - index - 1) * LIST_TRANSITION_DELAY, easing: expoInOut}}
                    in:fly={{y: 50, duration: LIST_TRANSITION_DURATION, delay: index * LIST_TRANSITION_DELAY, easing: expoInOut}}
                >
                    <span class="title">{item.title}</span>
                    {#if item.description}<span class="description">{item.description}</span>{/if}
                    <div class="line-separator"></div>
                    {#if item.detail}
                        <div class="manrope">{item.detail}</div>
                    {/if}
                </button>
            {/each}
        </div>
    {/if}
    {#if isContentOpen}
        <div class="flex h-full min-h-0 flex-col">
            <button onclick={() => {
                isContentOpen = false;
                setTimeout(() => {
                    isListOpen = true;
                    setTimeout(() => {
                        showItems = true;
                    }, 10);
                }, CONTENT_TRANSITION_DURATION - TRANSITION_UPDATE_ANTICIPATION);
            }}
            out:fly={{y: 50, duration: CONTENT_TRANSITION_DURATION, easing: expoInOut}}
            in:fly={{y: 60, duration: CONTENT_TRANSITION_DURATION * 1.4, easing: expoOut}}
            class="w-fit shrink-0 mb-2 pr-4 pl-2 py-1 bg-neutral-300 bg-opacity-40 dark:bg-neutral-700 dark:bg-opacity-35 rounded-xl flex gap-1 hover:bg-opacity-90 dark:hover:bg-opacity-95"
            >
                <ChevronLeft></ChevronLeft> {backLabel}
            </button>
            <div class="min-h-0 flex-1" out:fly={{y: 50, duration: CONTENT_TRANSITION_DURATION, delay: 100, easing: expoInOut}} in:fly={{y: 60, duration: CONTENT_TRANSITION_DURATION * 1.4, delay: 200, easing: expoOut}}>
                {#if CurrentContent}
                    <CurrentContent />
                {/if}
            </div>
        </div>
    {/if}
</article>

<style lang="scss">

    @use '/src/style/util';

    .content-list {
        padding-left: clamp(0px, 5%, 1rem);
        padding-right: clamp(0px, 5%, 1rem);
        @apply min-h-full my-20 flex flex-col justify-center align-middle;

        button {
            container-type: inline-size;
            @apply flex items-center justify-around gap-1 align-middle text-center rounded-xl cursor-pointer bg-neutral-500 bg-opacity-0 hover:bg-opacity-15;
        

            padding: clamp(6px, 8%, .8rem) clamp(8px, 1rem, 1.5rem) !important;

            .title {
                @apply manrope-bold text-lg;
            }

            .description {
                @apply text-neutral-500 dark:text-neutral-400 manrope-semibold;

                &::before {
                    content: '~';
                    font-size: small;
                    padding-right: 4px;
                }
            }

            .line-separator {
                @apply border-t border-neutral-400 flex-grow mx-4 my-0;
            }

            // ik this class is a utility for a font but why not use it for other things
            .manrope {
                @apply my-0 p-0;
            }

            @container (max-width: 420px) {
                .description {
                    display: none;
                }
            }
        }

        button:not(:last-child) {
            &::after {
                content: '';
                position: absolute;
                bottom: 0;
                left: 4%;
                width: 92%;
                height: 1px;
                @apply bg-neutral-400 dark:bg-neutral-600 bg-opacity-10;
            }
        }
    }
</style>
