import { cloneDeep } from "lodash-es";

const stateDefault = {
  searchQuery: "",
  searchTerm: "",
  selectedLocation: null,
  isSidebarOpen: false,
  isDummySidebarOpen: false,
};

export const useAppState = () => {
  const appState = useState("app-state", () => cloneDeep(stateDefault));

  return { appState };
};
