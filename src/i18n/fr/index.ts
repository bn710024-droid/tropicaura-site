/**
 * Dictionnaire français : la RÉFÉRENCE. Chaque autre langue a exactement la même forme (même clés,
 * mêmes fonctions) : TypeScript refuse un dictionnaire incomplet.
 */
import { common } from './common';
import { header } from './header';
import { auth } from './auth';
import { orders } from './orders';
import { suivi } from './suivi';
import { product } from './product';
import { pro } from './pro';
import { cart } from './cart';
import { checkout } from './checkout';
import { request } from './request';
import { promo } from './promo';
import { home } from './home';
import { videos } from './videos';
import { profile } from './profile';
import { misc } from './misc';
import { shared } from './shared';

export const fr = { common, header, auth, orders, suivi, product, pro, cart, checkout, request, promo, home, videos, profile, misc, shared };

type Widen<T> = T extends (...args: infer A) => string ? (...args: A) => string : T extends string ? string : { [K in keyof T]: Widen<T[K]> };
/** Forme d'un dictionnaire : celle du français, textes libres. */
export type Dict = Widen<typeof fr>;
