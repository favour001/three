import { mainStore } from './state'
import pinia from './index'
const store = mainStore(pinia)

export { store }