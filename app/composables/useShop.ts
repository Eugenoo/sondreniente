export const useShop = () =>
  useState('shop', () => ({
    tab: 'always' as 'always' | 'small' | 'custom' | 'order',
    cart: {} as Record<string, number>,
    colors: [] as string[],
    notes: ''
  }))
