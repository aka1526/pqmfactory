import { createContext } from "react";

/** False when the plant is only being shown (inside the logistics world), true in the editor. */
export const Editable = createContext(true);
