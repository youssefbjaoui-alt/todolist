"use strict";

const CLE_STOCKAGE = "esen_todo_taches_v1";
let taches = [];
let filtreActuel = "toutes";

const champTache = document.querySelector("#champ-tache");
const btnAjouter = document.querySelector("#btn-ajouter");
const messageErreur = document.querySelector("#message-erreur");
const listeTaches = document.querySelector("#liste-taches");
const compteurTaches = document.querySelector("#compteur-taches");
const filtreToutes = document.querySelector("#filtre-toutes");
const filtreActives = document.querySelector("#filtre-actives");
const filtreTerminees = document.querySelector("#filtre-terminees");

function chargerTaches() {
    const donnees = localStorage.getItem(CLE_STOCKAGE);
    if (donnees !== null) {
        try {
            const parsed = JSON.parse(donnees);
            if (Array.isArray(parsed)) {
                taches = parsed;
            }
        } catch (erreur) {
            taches = [];
        }
    }
}

function sauvegarderTaches() {
    localStorage.setItem(CLE_STOCKAGE, JSON.stringify(taches));
}

function mettreAJourCompteur() {
    const restantes = taches.filter(function (tache) {
        return !tache.terminee;
    }).length;
    const pluriel = restantes > 1 ? "s" : "";
    compteurTaches.textContent = `${restantes} tâche${pluriel} restante${pluriel}`;
}

function mettreAJourFiltresVisuels() {
    filtreToutes.classList.remove("actif");
    filtreActives.classList.remove("actif");
    filtreTerminees.classList.remove("actif");

    if (filtreActuel === "toutes") {
        filtreToutes.classList.add("actif");
    } else if (filtreActuel === "actives") {
        filtreActives.classList.add("actif");
    } else {
        filtreTerminees.classList.add("actif");
    }
}

function ajouterTache() {
    const texte = champTache.value.trim();
    if (texte === "") {
        messageErreur.textContent = "Veuillez saisir une tâche non vide.";
        return;
    }

    messageErreur.textContent = "";
    taches.push({
        id: Date.now(),
        texte: texte,
        terminee: false
    });
    sauvegarderTaches();
    champTache.value = "";
    afficherTaches();
}

function basculerTache(id) {
    taches = taches.map(function (tache) {
        if (tache.id === id) {
            return { id: tache.id, texte: tache.texte, terminee: !tache.terminee };
        }
        return tache;
    });
    sauvegarderTaches();
    afficherTaches();
}

function supprimerTache(id) {
    taches = taches.filter(function (tache) {
        return tache.id !== id;
    });
    sauvegarderTaches();
    afficherTaches();
}

function modifierTache(id) {
    const cible = taches.find(function (tache) {
        return tache.id === id;
    });
    if (!cible) {
        return;
    }

    const nouveauTexte = prompt("Modifier la tâche :", cible.texte);
    if (nouveauTexte === null) {
        return;
    }

    const nettoye = nouveauTexte.trim();
    if (nettoye === "") {
        messageErreur.textContent = "Le texte modifié ne peut pas être vide.";
        return;
    }

    messageErreur.textContent = "";
    cible.texte = nettoye;
    sauvegarderTaches();
    afficherTaches();
}

function afficherTaches() {
    listeTaches.innerHTML = "";
    mettreAJourCompteur();
    mettreAJourFiltresVisuels();

    const tachesFiltrees = taches.filter(function (tache) {
        if (filtreActuel === "actives") {
            return !tache.terminee;
        }
        if (filtreActuel === "terminees") {
            return tache.terminee;
        }
        return true;
    });

    for (const tache of tachesFiltrees) {
        const li = document.createElement("li");
        li.className = tache.terminee ? "item-tache terminee" : "item-tache";

        const span = document.createElement("span");
        span.className = "texte-tache";
        span.textContent = tache.texte;
        span.addEventListener("click", function () {
            basculerTache(tache.id);
        });

        const actions = document.createElement("div");
        actions.className = "actions-tache";

        const btnModif = document.createElement("button");
        btnModif.type = "button";
        btnModif.className = "btn-action btn-modifier";
        btnModif.textContent = "Modifier";
        btnModif.addEventListener("click", function () {
            modifierTache(tache.id);
        });

        const btnSuppr = document.createElement("button");
        btnSuppr.type = "button";
        btnSuppr.className = "btn-action btn-supprimer";
        btnSuppr.textContent = "Supprimer";
        btnSuppr.addEventListener("click", function () {
            supprimerTache(tache.id);
        });

        actions.appendChild(btnModif);
        actions.appendChild(btnSuppr);
        li.appendChild(span);
        li.appendChild(actions);
        listeTaches.appendChild(li);
    }
}

btnAjouter.addEventListener("click", ajouterTache);

champTache.addEventListener("keydown", function (event) {
    if (event.key === "Enter") {
        ajouterTache();
    }
});

filtreToutes.addEventListener("click", function () {
    filtreActuel = "toutes";
    afficherTaches();
});

filtreActives.addEventListener("click", function () {
    filtreActuel = "actives";
    afficherTaches();
});

filtreTerminees.addEventListener("click", function () {
    filtreActuel = "terminees";
    afficherTaches();
});

chargerTaches();
afficherTaches();