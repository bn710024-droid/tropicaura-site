import type { Dict } from '../fr';
import { common, header, auth } from './base';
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

export const es: Dict = { common, header, auth, orders, suivi, product, pro, cart, checkout, request, promo, home, videos, profile, misc, shared };
