import React, { useState } from 'react';
import { Utensils, Flame, Plus, Minus, Check, Star, Filter, ShoppingCart, ArrowRight } from 'lucide-react';
import { MenuItem, CartItem } from '../types';

interface SignatureDishesProps {
  menuItems: MenuItem[];
  cartItems?: CartItem[];
  onAddToCart: (item: MenuItem, quantity?: number) => void;
  onUpdateCartQuantity?: (cartItemId: string, newQty: number) => void;
  onGoToCheckout?: () => void;
}

export const SignatureDishes: React.FC<SignatureDishesProps> = ({
  menuItems,
  cartItems = [],
  onAddToCart,
  onUpdateCartQuantity,
  onGoToCheckout,
}) => {
  const [activeCategory, setActiveCategory] = useState<string>('all');

  const filteredItems = activeCategory === 'all'
    ? menuItems
    : menuItems.filter((item) => item.category === activeCategory);

  const getCartItemForDish = (dishId: string) => {
    return cartItems.find((c) => c.id === `menu-${dishId}` || c.id === dishId);
  };

  const totalCartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const totalCartAmount = cartItems.reduce((sum, item) => sum + (item.unitPriceKES * item.quantity), 0);

  return (
    <section id="dishes-section" className="py-20 bg-[#142A1F]/40 relative border-b border-[#B8923D]/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded bg-[#142A1F] border border-[#B8923D]/30 font-mono-ledger text-xs text-[#D4AF5E] uppercase tracking-widest mb-3">
            <Flame className="w-3.5 h-3.5 text-[#B8923D]" />
            <span>AUTHENTIC ANNEX FLAVORS</span>
          </div>
          
          <h2 className="font-serif-display text-3xl sm:text-4xl font-extrabold text-[#F3EFE4] tracking-tight">
            Signature Dishes & Grill Specialties
          </h2>
          <p className="mt-3 text-sm sm:text-base text-[#F3EFE4]/70 font-sans">
            Select a variety of items below and add them to your cart. Order multiple dishes, drinks, or accommodation passes in a single booking!
          </p>
        </div>

        {/* Floating Cart Quick Banner if items selected */}
        {totalCartCount > 0 && (
          <div className="mb-8 bg-gradient-to-r from-[#142A1F] via-[#1C3A2B] to-[#142A1F] p-4 rounded-xl border-2 border-[#D4AF5E] shadow-2xl flex flex-col sm:flex-row items-center justify-between gap-4 font-mono-ledger">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-[#B8923D] flex items-center justify-center text-[#0D1B14] font-bold">
                <ShoppingCart className="w-5 h-5" />
              </div>
              <div>
                <div className="text-xs text-[#B8923D] uppercase font-bold">Your Multi-Item Cart Active</div>
                <div className="text-sm font-bold text-[#F3EFE4]">
                  {totalCartCount} Item{totalCartCount > 1 ? 's' : ''} Selected &bull; <span className="text-[#D4AF5E]">KES {totalCartAmount.toLocaleString()}</span>
                </div>
              </div>
            </div>

            <button
              onClick={onGoToCheckout}
              className="bg-[#B8923D] hover:bg-[#D4AF5E] text-[#0D1B14] font-bold text-xs uppercase px-5 py-2.5 rounded-lg border border-[#D4AF5E] shadow flex items-center gap-2 transition-all cursor-pointer hover:scale-105"
            >
              <span>Review Cart & Checkout Order</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Category Filters */}
        <div className="flex flex-wrap justify-center items-center gap-2 mb-10 font-mono-ledger text-xs">
          <button
            onClick={() => setActiveCategory('all')}
            className={`px-4 py-2 rounded transition-all border ${
              activeCategory === 'all'
                ? 'bg-[#B8923D] text-[#0D1B14] font-bold border-[#D4AF5E] shadow-md'
                : 'bg-[#142A1F] text-[#F3EFE4]/80 border-[#B8923D]/20 hover:border-[#B8923D]/50'
            }`}
          >
            All Dishes ({menuItems.length})
          </button>

          <button
            onClick={() => setActiveCategory('nyama_choma')}
            className={`px-4 py-2 rounded transition-all border ${
              activeCategory === 'nyama_choma'
                ? 'bg-[#B8923D] text-[#0D1B14] font-bold border-[#D4AF5E] shadow-md'
                : 'bg-[#142A1F] text-[#F3EFE4]/80 border-[#B8923D]/20 hover:border-[#B8923D]/50'
            }`}
          >
            🔥 Goat & Beef Nyama Choma
          </button>

          <button
            onClick={() => setActiveCategory('grill')}
            className={`px-4 py-2 rounded transition-all border ${
              activeCategory === 'grill'
                ? 'bg-[#B8923D] text-[#0D1B14] font-bold border-[#D4AF5E] shadow-md'
                : 'bg-[#142A1F] text-[#F3EFE4]/80 border-[#B8923D]/20 hover:border-[#B8923D]/50'
            }`}
          >
            🍗 Kienyeji Chicken & Grill
          </button>

          <button
            onClick={() => setActiveCategory('traditional')}
            className={`px-4 py-2 rounded transition-all border ${
              activeCategory === 'traditional'
                ? 'bg-[#B8923D] text-[#0D1B14] font-bold border-[#D4AF5E] shadow-md'
                : 'bg-[#142A1F] text-[#F3EFE4]/80 border-[#B8923D]/20 hover:border-[#B8923D]/50'
            }`}
          >
            🐟 Fish & Traditional Delicacies
          </button>

          <button
            onClick={() => setActiveCategory('drinks')}
            className={`px-4 py-2 rounded transition-all border ${
              activeCategory === 'drinks'
                ? 'bg-[#B8923D] text-[#0D1B14] font-bold border-[#D4AF5E] shadow-md'
                : 'bg-[#142A1F] text-[#F3EFE4]/80 border-[#B8923D]/20 hover:border-[#B8923D]/50'
            }`}
          >
            🍹 Drinks & Desserts
          </button>
        </div>

        {/* Menu Cards Grid - Ticket Stub Motif */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredItems.map((dish) => {
            const cartEntry = getCartItemForDish(dish.id);
            const inCartQty = cartEntry ? cartEntry.quantity : 0;

            return (
              <div
                key={dish.id}
                className={`ticket-stub bg-[#142A1F] rounded-lg p-5 flex flex-col justify-between border transition-all group shadow-xl ${
                  inCartQty > 0
                    ? 'border-[#D4AF5E] ring-1 ring-[#D4AF5E]/50'
                    : 'border-[#B8923D]/30 hover:border-[#D4AF5E]'
                }`}
              >
                <div>
                  {/* Top Ticket Ledger Number Header */}
                  <div className="flex items-center justify-between pb-3 border-b-2 border-dashed border-[#B8923D]/30 mb-4">
                    <span className="font-mono-ledger text-xs text-[#B8923D] tracking-widest font-bold">
                      NO. {dish.itemNumber}
                    </span>
                    {dish.popular && (
                      <span className="bg-[#6B1E2B] text-[#F3EFE4] font-mono-ledger text-[10px] px-2 py-0.5 rounded font-bold uppercase border border-[#B8923D]/40 flex items-center gap-1">
                        <Star className="w-3 h-3 text-[#D4AF5E] fill-current" />
                        Chef's Choice
                      </span>
                    )}
                  </div>

                  {/* Image Frame */}
                  <div className="relative rounded overflow-hidden aspect-[4/3] mb-4 border border-[#B8923D]/20">
                    <img
                      src={dish.image}
                      alt={dish.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0D1B14]/90 via-transparent to-transparent" />
                    
                    {/* Price Stamp */}
                    <div className="absolute bottom-2.5 right-2.5 bg-[#0D1B14]/90 backdrop-blur-md px-3 py-1 rounded border border-[#D4AF5E] font-mono-ledger font-bold text-sm text-[#D4AF5E]">
                      KES {dish.priceKES.toLocaleString()}
                    </div>

                    {/* Quantity Badge if in cart */}
                    {inCartQty > 0 && (
                      <div className="absolute top-2.5 left-2.5 bg-[#5B6B4F] text-[#F3EFE4] font-mono-ledger font-bold text-xs px-2.5 py-1 rounded border border-[#D4AF5E] shadow-lg flex items-center gap-1">
                        <Check className="w-3.5 h-3.5 text-[#D4AF5E]" />
                        <span>{inCartQty} in Cart</span>
                      </div>
                    )}
                  </div>

                  {/* Item Details */}
                  <h3 className="font-serif-display font-bold text-xl text-[#F3EFE4] mb-2 group-hover:text-[#D4AF5E] transition-colors">
                    {dish.name}
                  </h3>
                  <p className="text-xs text-[#F3EFE4]/75 line-clamp-3 mb-4 leading-relaxed">
                    {dish.description}
                  </p>
                </div>

                {/* Footer Cart Controls */}
                <div className="pt-4 border-t border-[#B8923D]/20 flex items-center justify-between">
                  <div className="font-mono-ledger text-[11px] text-[#B8923D]">
                    {dish.available ? '● Freshly Prepared' : '○ Sold Out Today'}
                  </div>

                  {inCartQty > 0 && onUpdateCartQuantity ? (
                    <div className="flex items-center gap-2 bg-[#0D1B14] p-1 rounded-lg border border-[#D4AF5E]">
                      <button
                        onClick={() => onUpdateCartQuantity(cartEntry!.id, inCartQty - 1)}
                        className="w-7 h-7 bg-[#142A1F] hover:bg-[#6B1E2B] text-[#F3EFE4] rounded flex items-center justify-center font-bold text-xs transition-colors cursor-pointer"
                        title="Decrease quantity"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="font-mono-ledger font-bold text-xs text-[#D4AF5E] px-2 min-w-[20px] text-center">
                        {inCartQty}
                      </span>
                      <button
                        onClick={() => onUpdateCartQuantity(cartEntry!.id, inCartQty + 1)}
                        className="w-7 h-7 bg-[#5B6B4F] hover:bg-[#5B6B4F]/80 text-[#F3EFE4] rounded flex items-center justify-center font-bold text-xs transition-colors cursor-pointer"
                        title="Increase quantity"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => onAddToCart(dish, 1)}
                      className="bg-[#B8923D] hover:bg-[#D4AF5E] text-[#0D1B14] font-mono-ledger text-xs font-bold px-3.5 py-2 rounded transition-all flex items-center gap-1.5 border border-[#D4AF5E] cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Add to Cart
                    </button>
                  )}
                </div>

              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
};
