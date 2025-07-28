import { cloneDeep } from "lodash-es";

const stateDefault = {
  searchQuery: "",
  searchTerm: "",
  selectedLocation: null,
};

export const useAppState = () => {
  const appState = useState("app-state", () => cloneDeep(stateDefault));

  return { appState };
};
