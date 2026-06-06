import React, { useState } from 'react';
import { GroceryItem } from '../types';
import { CheckSquare, Square, ShoppingBag, ShoppingCart, Plus, Search, EyeOff, Eye, Copy, Check, Printer } from 'lucide-react';

interface GroceryListDisplayProps {
  groceryList: GroceryItem[];
}

export default function GroceryListDisplay({ groceryList }: GroceryListDisplayProps) {
  // Store both original items + user inserted items
  const [items, setItems] = useState<GroceryItem[]>(() => groceryList);
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({});
  const [searchTerm, setSearchTerm] = useState('');
  const [hideChecked, setHideChecked] = useState(false);
  const [copied, setCopied] = useState(false);

  // New element states
  const [newItemName, setNewItemName] = useState('');
  const [newItemCategory, setNewItemCategory] = useState<'Produce' | 'Proteins' | 'Dairy' | 'Pantry' | 'Other'>('Produce');
  const [newItemQuantity, setNewItemQuantity] = useState('');
  const [newItemCost, setNewItemCost] = useState('0.00');

  const handleToggle = (name: string) => {
    setCheckedItems(prev => ({
      ...prev,
      [name]: !prev[name]
    }));
  };

  const handleAddNewItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemName.trim()) return;

    const added: GroceryItem = {
      name: newItemName.trim(),
      category: newItemCategory,
      quantity: newItemQuantity.trim() || '1 unit',
      estimatedCost: parseFloat(newItemCost) || 0
    };

    setItems(prev => [...prev, added]);
    setNewItemName('');
    setNewItemQuantity('');
    setNewItemCost('0.00');
  };

  const copyToClipboard = () => {
    const textLines = items.map(item => {
      const status = checkedItems[item.name] ? '[x]' : '[ ]';
      return `${status} ${item.name} (${item.quantity}) - $${item.estimatedCost.toFixed(2)}`;
    });
    navigator.clipboard.writeText(`My Grocery List:\n${textLines.join('\n')}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const triggerPrint = () => {
    window.print();
  };

  // Filter logic
  const filteredItems = items.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesChecked = hideChecked ? !checkedItems[item.name] : true;
    return matchesSearch && matchesChecked;
  });

  const totalGroceryCost = items.reduce((sum, item) => sum + item.estimatedCost, 0);
  const checkedCost = items.reduce((sum, item) => sum + (checkedItems[item.name] ? item.estimatedCost : 0), 0);
  const totalItemsCount = items.length;
  const checkedCount = items.filter(item => checkedItems[item.name]).length;
  const percentBought = totalItemsCount > 0 ? Math.round((checkedCount / totalItemsCount) * 100) : 0;

  // Group items by category
  const categories = ['Produce', 'Proteins', 'Dairy', 'Pantry', 'Other'] as const;
  const itemsByCategory = categories.reduce((acc, cat) => {
    acc[cat] = filteredItems.filter(item => item.category === cat);
    return acc;
  }, {} as Record<string, GroceryItem[]>);

  return (
    <div className="space-y-6">
      <div className="border-b border-gray-100 pb-3 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
            <ShoppingCart className="w-5 h-5 text-indigo-600" />
            Categorized Grocery Shopping List
          </h2>
          <p className="text-sm text-gray-500">Pick up these missing ingredients at your local store. Tap to mark as purchased.</p>
        </div>

        {/* Exporter actions */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            id="btn-copy-list"
            onClick={copyToClipboard}
            className="px-3 py-1.5 bg-gray-50 hover:bg-gray-100 border border-gray-200 rounded-lg text-xs font-semibold text-gray-700 flex items-center gap-1 transition cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5 text-gray-500" />}
            <span>{copied ? 'Copied List!' : 'Copy to Clipboard'}</span>
          </button>
          <button
            type="button"
            id="btn-print-list"
            onClick={triggerPrint}
            className="px-3 py-1.5 bg-gray-50 hover:bg-gray-100 border border-gray-200 rounded-lg text-xs font-semibold text-gray-700 flex items-center gap-1 transition cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5 text-gray-500" />
            <span>Print List</span>
          </button>
        </div>
      </div>

      {/* Summary Widget */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-gray-50 border border-gray-100 p-4 rounded-2xl">
        <div className="space-y-1">
          <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wide block">Total Items needed</span>
          <span id="grocery-total-items" className="text-xl font-black text-gray-800">{checkedCount} of {totalItemsCount} bought</span>
        </div>
        <div className="space-y-1">
          <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wide block">Remaining List Cost</span>
          <span id="grocery-total-cost" className="text-xl font-black text-emerald-600">${Math.max(0, totalGroceryCost - checkedCost).toFixed(2)} / ${totalGroceryCost.toFixed(2)}</span>
        </div>
        <div className="space-y-1">
          <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wide block font-mono">Shopping Progress</span>
          <div className="flex items-center gap-2 mt-1">
            <div className="w-full bg-gray-200 h-2.5 rounded-full overflow-hidden">
              <div
                className="bg-indigo-600 h-full transition-all duration-300"
                style={{ width: `${percentBought}%` }}
              />
            </div>
            <span className="text-xs font-bold font-mono text-indigo-600">{percentBought}%</span>
          </div>
        </div>
      </div>

      {/* Filter and control controls */}
      <div className="flex flex-col sm:flex-row items-center gap-3 bg-white border border-gray-100 p-3 rounded-xl shadow-2xs">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search shopping list items..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-1.5 text-xs border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
        </div>
        <button
          type="button"
          onClick={() => setHideChecked(prev => !prev)}
          className={`px-3 py-1.5 text-xs rounded-lg border font-medium flex items-center gap-1.5 w-full sm:w-auto justify-center cursor-pointer transition ${
            hideChecked 
              ? 'border-indigo-600 bg-indigo-50/50 text-indigo-700' 
              : 'border-gray-200 text-gray-600 hover:bg-gray-50'
          }`}
        >
          {hideChecked ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
          <span>{hideChecked ? 'Showing Unbought Only' : 'Show All Items'}</span>
        </button>
      </div>

      {/* Interactive Item Adder form */}
      <form onSubmit={handleAddNewItem} className="bg-slate-50 p-4 rounded-xl border border-gray-200/60 grid grid-cols-1 sm:grid-cols-12 gap-2 text-xs">
        <div className="sm:col-span-4">
          <input
            type="text"
            required
            placeholder="Add custom item... (e.g. Napkins)"
            value={newItemName}
            onChange={(e) => setNewItemName(e.target.value)}
            className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-1 focus:ring-indigo-500 text-gray-800"
          />
        </div>
        <div className="sm:col-span-2">
          <select
            value={newItemCategory}
            onChange={(e) => setNewItemCategory(e.target.value as any)}
            className="w-full bg-white border border-gray-200 rounded-lg px-2 py-2 focus:outline-none focus:ring-1 focus:ring-indigo-500 text-gray-700 font-semibold"
          >
            <option value="Produce">Produce</option>
            <option value="Proteins">Proteins</option>
            <option value="Dairy">Dairy</option>
            <option value="Pantry">Pantry</option>
            <option value="Other">Other</option>
          </select>
        </div>
        <div className="sm:col-span-2">
          <input
            type="text"
            placeholder="Qty (e.g. 1 pack)"
            value={newItemQuantity}
            onChange={(e) => setNewItemQuantity(e.target.value)}
            className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-1 focus:ring-indigo-500 text-gray-800"
          />
        </div>
        <div className="sm:col-span-2">
          <input
            type="number"
            step="0.01"
            placeholder="Est. Cost"
            value={newItemCost}
            onChange={(e) => setNewItemCost(e.target.value)}
            className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-1 focus:ring-indigo-500 text-gray-800"
          />
        </div>
        <div className="sm:col-span-2">
          <button
            type="submit"
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-4 rounded-lg flex items-center justify-center gap-1 transition cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add item
          </button>
        </div>
      </form>

      {/* Categories Columns */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {categories.map((category) => {
          const itemsOfCategory = itemsByCategory[category];
          if (!itemsOfCategory || itemsOfCategory.length === 0) return null;

          return (
            <div key={category} className="bg-white border border-gray-100 p-5 rounded-xl space-y-3">
              <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wider flex items-center gap-2 border-b border-gray-100 pb-2">
                <span className="w-2.5 h-2.5 rounded-full bg-indigo-500" />
                {category}
                <span className="text-xs font-normal text-gray-400 ml-auto">({itemsOfCategory.length} displayed)</span>
              </h3>

              <ul className="divide-y divide-gray-50 text-xs">
                {itemsOfCategory.map((item) => {
                  const isChecked = !!checkedItems[item.name];
                  return (
                    <li
                      key={item.name}
                      onClick={() => handleToggle(item.name)}
                      className={`py-2.5 flex items-center justify-between cursor-pointer select-none transition ${
                        isChecked ? 'opacity-50 line-through' : 'hover:bg-gray-50/50'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        {isChecked ? (
                          <CheckSquare className="w-4.5 h-4.5 text-indigo-600 flex-shrink-0" />
                        ) : (
                          <Square className="w-4.5 h-4.5 text-gray-300 flex-shrink-0" />
                        )}
                        <span className="text-sm text-gray-700 font-medium">{item.name}</span>
                        <span className="text-xs text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded-md font-mono">
                          {item.quantity}
                        </span>
                      </div>
                      <span className="text-xs font-semibold text-gray-900 bg-emerald-50 text-emerald-800 px-2.5 py-0.5 rounded-full">
                        ${item.estimatedCost.toFixed(2)}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </div>
    </div>
  );
}

