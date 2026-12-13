import { pick } from './bot'
self.onmessage = (e: MessageEvent) => { (self as any).postMessage(pick(e.data.s, e.data.lv)) }
