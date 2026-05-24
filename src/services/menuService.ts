import { api } from "../api/client"
import type { MenuItem, CreateMenuPayload } from "../types"

/**
 * Get all menu items
 */
export const getMenuItems = async (): Promise<MenuItem[]> => {
    const res = await api.get<MenuItem[]>("/menu/")
    return res.data
}

/**
 * Get a single menu item by ID
 */
export const getMenuItem = async (id: number): Promise<MenuItem> => {
    const res = await api.get<MenuItem>(`/menu/${id}`)
    return res.data
}

/**
 * Create a new menu item
 */
export const createMenuItem = async (payload: CreateMenuPayload): Promise<MenuItem> => {
    const res = await api.post<MenuItem>("/menu/", payload)
    return res.data
}

/**
 * Update the price of a menu item
 */
export const updateItemPrice = async (
    id: number,
    price: number
): Promise<{ message: string; id: number; item: string; new_price: number }> => {
    const res = await api.patch<{ message: string; id: number; item: string; new_price: number }>(
        `/menu/${id}/price`,
        { price }
    )
    return res.data
}

/**
 * Toggle active/hidden status (soft delete) of a menu item
 */
export const toggleItemActive = async (
    id: number,
    active: number
): Promise<{ message: string; id: number; item: string; active: number }> => {
    const res = await api.patch<{ message: string; id: number; item: string; active: number }>(
        `/menu/${id}/active`,
        { active }
    )
    return res.data
}
