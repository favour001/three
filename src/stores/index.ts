import {mainStore} from "./threeState.ts";
import {storeToRefs} from "pinia";

const store = mainStore()
export default storeToRefs(store)