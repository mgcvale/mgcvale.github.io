import { AboutWindow, ProjectsWindow } from "$lib/components/windows";
import { GlobeIcon, Info, Lightbulb, NotebookPen, Wrench } from "lucide-svelte";
import { WindowEntry } from "../service/windowManager.svelte";
import BrowserWindow from "$lib/components/windows/BrowserWindow.svelte";
import BlogsWindow from "$lib/components/windows/ArticlesWindow.svelte";
import ToolsWindow from "$lib/components/windows/ToolsWindow.svelte";

export const windowNames = {
    0:  {
        english: {
            name: "About",
            smallName: "About",    
        },
        portuguese: {
            name: "Sobre",
            smallName: "Sobre",
        }
    },
    1: {
        english: {
            name: "Projects",
            smallName: "Projects",
        },
        portuguese: {
            name: "Projetos",
            smallName: "Projetos"
        }
    },
    2: {
        english: {
            name: "Web Browser",
            smallName: "Browser"
        },
        portuguese: {
            name: "Navegador Web",
            smallName: "Navegador"
        }
    },
    3: {
        english: {
            name: "Articles",
            smallName: "Articles"
        },
        portuguese: {
            name: "Artigos",
            smallName: "Artigos"
        }
    },
    4: {
        english: {
            name: "Tools",
            smallName: "Tools"
        },
        portuguese: {
            name: "Ferramentas",
            smallName: "Ferramentas"
        }
    }
}

export const englishWindows: WindowEntry[] = [
    new WindowEntry(
        0,
        "About",
        "About",
        AboutWindow,
        false,
        true,
        Info
    ),
    new WindowEntry(
        1,
        "Projects",
        "Projects",
        ProjectsWindow,
        false,
        true,
        Lightbulb
    ),
    new WindowEntry(
        2,
        "Web Browser",
        "Browser",
        BrowserWindow,
        false,
        true,
        GlobeIcon
    ),
    // Temporarily hidden. Restore this entry to add Articles back to the list.
    /* new WindowEntry(
        3,
        "Articles",
        "Articles",
        BlogsWindow,
        false,
        true,
        NotebookPen
    ), */
    new WindowEntry(
        4,
        "Tools",
        "Tools",
        ToolsWindow,
        false,
        true,
        Wrench
    ),
];
