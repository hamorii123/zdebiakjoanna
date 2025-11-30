const msg: string = "Hello!";
alert(msg);

// STAN APLIKACJI
let currentStyle: string = "default";

const styles: Record<string, string> = {
    default: "/labe.css",
    dark: "/labe1.css",
    blue: "/labe2.css",
};

// FUNKCJA PODMIANY STYLU
function switchStyle(styleName: string): void {
    const link = document.getElementById("dynamic-style") as HTMLLinkElement;

    if (!link) {
        console.error("Brak elementu <link id='dynamic-style'> w HTML");
        return;
    }

    currentStyle = styleName;
    link.href = styles[styleName];
    console.log("Zmieniono styl na:", styleName);
}

// GENEROWANIE LINKÓW W STOPCE
function renderStyleLinks(): void {
    const container = document.getElementById("style-switcher");

    if (!container) {
        console.error("Brak #style-switcher w stopce!");
        return;
    }

    container.innerHTML = "<h3>Wybierz styl:</h3>";

    Object.keys(styles).forEach(styleName => {
        const link = document.createElement("a");
        link.href = "#";
        link.textContent = styleName;
        link.style.marginRight = "10px";

        link.addEventListener("click", (e) => {
            e.preventDefault();
            switchStyle(styleName);
        });

        container.appendChild(link);
    });
}

// START APLIKACJI
renderStyleLinks();
