import { Banknote, BookOpen, Briefcase, Bus, ChartCandlestick, CircleEllipsis, Clapperboard, Coins, CreditCard, Dumbbell, Gamepad2, Gift, GraduationCap, Hammer, HeartPulse, House, Landmark, Monitor, PiggyBank, Plane, Repeat, Shirt, ShoppingBasket, Smartphone, Tag, Users, Utensils, Zap, type LucideIcon } from 'lucide-react'
import type { Kind, Look } from '../lib/core'
const C: Record<string, LucideIcon> = { basket: ShoppingBasket, eat: Utensils, home: House, power: Zap, phone: Smartphone, ride: Bus, health: HeartPulse, family: Users, wear: Shirt, fun: Clapperboard, subs: Repeat, learn: GraduationCap, trade: ChartCandlestick, other: CircleEllipsis, job: Briefcase, side: Hammer, gift: Gift, tag: Tag }
export const catIcon = (i?: string) => C[i ?? 'other'] ?? Tag
export const kindIcon: Record<Kind, LucideIcon> = { cash: Banknote, bank: Landmark, mobile: Smartphone, card: CreditCard, save: PiggyBank, trading: ChartCandlestick }
export const lookIcon: Record<Look, LucideIcon> = { console: Gamepad2, screen: Monitor, trip: Plane, book: BookOpen, sport: Dumbbell, coins: Coins, gift: Gift }
