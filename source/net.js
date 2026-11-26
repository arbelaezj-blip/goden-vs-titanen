import { joinRoom, selfId } from 'trystero/nostr';
import { makeNet } from './core.js';
window.GVTNet = makeNet(joinRoom, selfId, 'goden-vs-titanen-arena-v1');
