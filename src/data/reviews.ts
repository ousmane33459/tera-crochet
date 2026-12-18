export type Review = {
  name: string;
  text: string;
};

// Ajoutez ici de VRAIS avis de clients, avec leur accord.
// Tant que la liste est vide, la section « Avis » et ses liens sont masqués sur tout le site.
//
// Exemple :
// { name: "Prénom N.", text: "Texte de l'avis du client." },
export const reviews: Review[] = [];