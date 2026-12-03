import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import * as XLSX from 'xlsx';
import {
  Wallet, CheckCircle2, Clock, Plus, Pencil, Trash2, Download, Upload,
  RotateCcw, Search, Calendar, CreditCard, Sparkles, X, Check, AlertCircle,
  FileSpreadsheet, ChevronDown, ChevronUp, ArrowUp, ArrowDown, Receipt,
  Cloud, CloudOff, Share2, RefreshCw, MoreVertical, Flame, KeyRound
} from 'lucide-react';
import { supabase, isSupabaseConfigured } from './supabaseClient';

const STORAGE_PREFIX = 'alokasiku_household_v2_';
const ROOM_STORAGE_KEY = 'alokasiku_room_id';
const BRAND_LOGO_PATH = '/logo-alokasiku.jpg';

const INITIAL_DATA = {
  version: '1.0',
  period: 'Bulanan',
  hiddenIncomeData: {
    sources: [
      { id: 'inc-1', name: 'Gaji Suami / Utama', planned: 10500000, actual: 10500000 },
      { id: 'inc-2', name: 'Gaji Istri / Tambahan', planned: 5000000, actual: 5000000 },
      { id: 'inc-3', name: 'Bonus', planned: 0, actual: 0 },
    ],
  },
  allocations: [
    { id: 'item-1', type: 'planned', category: 'Belanja Dapur', name: 'Belanja Dapur & Sembako week 1', target: 500000, notes: '', payments: [{ id: 'p-1', date: '2026-11-01', amount: 500000, note: 'Pembayaran penuh' }] },
    { id: 'item-2', type: 'planned', category: 'Belanja Dapur', name: 'Belanja Dapur & Sembako week 2', target: 500000, notes: '', payments: [{ id: 'p-2', date: '2026-11-08', amount: 500000, note: 'Pembayaran penuh' }] },
    { id: 'item-3', type: 'planned', category: 'Belanja Dapur', name: 'Belanja Dapur & Sembako week 3', target: 500000, notes: '', payments: [{ id: 'p-3', date: '2026-11-15', amount: 500000, note: 'Pembayaran penuh' }] },
    { id: 'item-4', type: 'planned', category: 'Belanja Dapur', name: 'Belanja Dapur & Sembako week 4', target: 500000, notes: '', payments: [{ id: 'p-4', date: '2026-11-22', amount: 500000, note: 'Pembayaran penuh' }] },
    { id: 'item-5', type: 'planned', category: 'Belanja Dapur', name: 'Belanja Dapur & Sembako week 5', target: 500000, notes: '', payments: [{ id: 'p-5', date: '2026-11-25', amount: 500000, note: 'Pembayaran penuh' }] },
    { id: 'item-6', type: 'planned', category: 'Beras', name: 'Beras Q1', target: 170000, notes: 'Sudah Di Beli', payments: [{ id: 'p-6', date: '2026-11-02', amount: 170000, note: 'Sudah Di Beli' }] },
    { id: 'item-7', type: 'planned', category: 'Beras', name: 'Beras Q2', target: 170000, notes: '', payments: [{ id: 'p-7', date: '2026-11-16', amount: 170000, note: 'Pembayaran penuh' }] },
    { id: 'item-8', type: 'planned', category: 'Minum', name: 'isi ulang 4/week, le minerale 2/week', target: 320000, notes: '', payments: [{ id: 'p-8', date: '2026-11-03', amount: 320000, note: 'Alokasi bulanan' }] },
    { id: 'item-9', type: 'planned', category: 'Gas', name: 'Gas', target: 46000, notes: '', payments: [{ id: 'p-9', date: '2026-11-04', amount: 46000, note: 'Isi ulang gas' }] },
    { id: 'item-10', type: 'planned', category: 'Laundry', name: '4/week', target: 280000, notes: '', payments: [{ id: 'p-10', date: '2026-11-05', amount: 280000, note: 'Laundry bulanan' }] },
    { id: 'item-11', type: 'planned', category: 'Minyak dll', name: 'Minyak, gula, penyedap, dll', target: 150000, notes: '', payments: [{ id: 'p-11', date: '2026-11-05', amount: 150000, note: 'Belanja bumbu' }] },
    { id: 'item-12', type: 'planned', category: 'Cicilan', name: 'Rumah', target: 1500000, notes: '', payments: [{ id: 'p-12', date: '2026-11-05', amount: 1500000, note: 'Cicilan rumah' }] },
    { id: 'item-13', type: 'planned', category: 'Cicilan', name: 'lain-lain', target: 1000000, notes: '', payments: [{ id: 'p-13', date: '2026-11-05', amount: 1000000, note: 'Cicilan lain-lain' }] },
    { id: 'item-14', type: 'planned', category: 'Listrik', name: 'Listrik', target: 400000, notes: 'Baru Isi 50.000', payments: [{ id: 'p-14', date: '2026-11-10', amount: 50000, note: 'Baru Isi 50.000' }] },
    { id: 'item-15', type: 'planned', category: 'E-money', name: 'Suami', target: 355000, notes: 'Baru Isi 100.000', payments: [{ id: 'p-15', date: '2026-11-10', amount: 100000, note: 'Baru Isi 100.000' }] },
    { id: 'item-16', type: 'planned', category: 'E-money', name: 'Istri', target: 150000, notes: 'Sudah Di Isi', payments: [{ id: 'p-16', date: '2026-11-03', amount: 150000, note: 'Sudah Di Isi' }] },
    { id: 'item-17', type: 'planned', category: 'Parkir', name: 'Suami', target: 115000, notes: '', payments: [{ id: 'p-17', date: '2026-11-06', amount: 115000, note: 'Parkir bulanan' }] },
    { id: 'item-18', type: 'planned', category: 'Parkir', name: 'Istri', target: 465000, notes: '', payments: [{ id: 'p-18', date: '2026-11-06', amount: 465000, note: 'Parkir bulanan' }] },
    { id: 'item-19', type: 'planned', category: 'Orang Tua', name: 'Suami', target: 1000000, notes: 'Sudah Di Transfer', payments: [{ id: 'p-19', date: '2026-11-01', amount: 1000000, note: 'Sudah Di Transfer' }] },
    { id: 'item-20', type: 'planned', category: 'Orang Tua', name: 'Istri', target: 1000000, notes: '', payments: [{ id: 'p-20', date: '2026-11-01', amount: 1000000, note: 'Transfer orang tua' }] },
    { id: 'item-21', type: 'planned', category: 'Bensin', name: 'Suami', target: 280000, notes: '', payments: [{ id: 'p-21', date: '2026-11-07', amount: 280000, note: 'Bensin' }] },
    { id: 'item-22', type: 'planned', category: 'Bensin', name: 'Istri', target: 100000, notes: '', payments: [{ id: 'p-22', date: '2026-11-07', amount: 100000, note: 'Bensin' }] },
    { id: 'item-23', type: 'planned', category: 'Arisan', name: 'SRO', target: 250000, notes: '', payments: [{ id: 'p-23', date: '2026-11-07', amount: 250000, note: 'Setoran arisan SRO' }] },
    { id: 'item-24', type: 'planned', category: 'Arisan', name: 'TDB', target: 165000, notes: '', payments: [{ id: 'p-24', date: '2026-11-14', amount: 165000, note: 'Setoran arisan TDB' }] },
    { id: 'item-25', type: 'planned', category: 'Pegangan', name: 'Suami', target: 400000, notes: '', payments: [{ id: 'p-25', date: '2026-11-01', amount: 400000, note: 'Pegangan bulanan' }] },
    { id: 'item-26', type: 'planned', category: 'Pegangan', name: 'Istri/Biaya Tak Terduga', target: 2000000, notes: '', payments: [{ id: 'p-26', date: '2026-11-01', amount: 2000000, note: 'Pegangan & dana tak terduga' }] },
    { id: 'item-27', type: 'planned', category: 'Pampers & Vitamin', name: 'Anak', target: 500000, notes: '', payments: [{ id: 'p-27', date: '2026-11-04', amount: 500000, note: 'Kebutuhan anak' }] },
  ],
};

const createFreshInitialData = () => JSON.parse(JSON.stringify(INITIAL_DATA));

const formatIDR = (val) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(Number(val) || 0);

const formatDateID = (dateStr) => {
  if (!dateStr) return '-';
  const d = new Date(dateStr + 'T00:00:00');
  if (isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });
};

const normalizeAppData = (parsed) => ({
  ...parsed,
  allocations: (parsed.allocations || []).map((item) => ({
    ...item,
    type: item.type === 'unplanned' ? 'unplanned' : 'planned',
    target: item.type === 'unplanned' ? 0 : Number(item.target) || 0,
    payments: Array.isArray(item.payments) ? item.payments : [],
  })),
});

const validateAppData = (parsed) => {
  if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.allocations)) return false;
  return parsed.allocations.every(
    (item) =>
      typeof item.id === 'string' &&
      typeof item.category === 'string' &&
      typeof item.name === 'string' &&
      (typeof item.target === 'number' || item.type === 'unplanned') &&
      Array.isArray(item.payments)
  );
};

const getInitialRoomId = () => {
  const params = new URLSearchParams(window.location.search);
  const urlRoom = params.get('room');
  if (urlRoom && urlRoom.trim()) {
    const clean = urlRoom.trim().toLowerCase().replace(/[^a-z0-9-_]/g, '');
    if (clean) {
      localStorage.setItem(ROOM_STORAGE_KEY, clean);
      return clean;
    }
  }
  return localStorage.getItem(ROOM_STORAGE_KEY) || 'keluarga-open';
};

const loadLocalRoomData = (room) => {
  try {
    const saved = localStorage.getItem(`${STORAGE_PREFIX}${room}`);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (validateAppData(parsed)) return normalizeAppData(parsed);
    }
  } catch (e) {
    console.error('Local cache read error:', e);
  }
  return createFreshInitialData();
};

export default function App() {
  const [roomId, setRoomId] = useState(getInitialRoomId);
  const [syncStatus, setSyncStatus] = useState(isSupabaseConfigured ? 'connecting' : 'local-only');
  const [appData, setAppData] = useState(() => loadLocalRoomData(getInitialRoomId()));
  const [logoError, setLogoError] = useState(false);

  const isRemoteUpdate = useRef(false);
  const isInitialCloudLoaded = useRef(false);
  const lastLocalPushTimestamp = useRef('');

  const [activeTab, setActiveTab] = useState('dashboard');
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [expandedRow, setExpandedRow] = useState(null);
  const [toast, setToast] = useState(null);

  // Modals
  const [payModal, setPayModal] = useState({ open: false, itemId: '', editPayment: null, forceType: null });
  const [itemModal, setItemModal] = useState({ open: false, editItem: null });
  const [confirmModal, setConfirmModal] = useState({ open: false, title: '', message: '', onConfirm: null });
  const [roomModalOpen, setRoomModalOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [roomInput, setRoomInput] = useState(roomId);
  const fileInputRef = useRef(null);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  }, []);

  useEffect(() => {
    const url = new URL(window.location.href);
    url.searchParams.set('room', roomId);
    window.history.replaceState({}, '', url.toString());
    localStorage.setItem(ROOM_STORAGE_KEY, roomId);
  }, [roomId]);

  const fetchFromSupabase = useCallback(
    async (targetRoom, notify = false) => {
      if (!isSupabaseConfigured || !supabase) {
        setSyncStatus('local-only');
        isInitialCloudLoaded.current = true;
        return;
      }

      setSyncStatus('connecting');
      const { data, error } = await supabase
        .from('household_allocations')
        .select('data, updated_at')
        .eq('id', targetRoom)
        .maybeSingle();

      if (error) {
        console.error('Supabase fetch error:', error);
        setSyncStatus('error');
        isInitialCloudLoaded.current = true;
        if (notify) showToast(`Gagal memuat cloud: ${error.message}`, 'error');
        return;
      }

      if (data && validateAppData(data.data)) {
        const normalized = normalizeAppData(data.data);
        isRemoteUpdate.current = true;
        setAppData(normalized);
        localStorage.setItem(`${STORAGE_PREFIX}${targetRoom}`, JSON.stringify(normalized));
        setSyncStatus('synced');
        isInitialCloudLoaded.current = true;
        if (notify) showToast('Data terbaru berhasil dimuat dari Cloud');
      } else {
        const seedData = loadLocalRoomData(targetRoom);
        const nowIso = new Date().toISOString();
        lastLocalPushTimestamp.current = nowIso;

        const { error: upsertErr } = await supabase
          .from('household_allocations')
          .upsert({ id: targetRoom, data: seedData, updated_at: nowIso });

        isInitialCloudLoaded.current = true;
        if (upsertErr) {
          console.error('Supabase initial upsert error:', upsertErr);
          setSyncStatus('error');
        } else {
          setSyncStatus('synced');
        }
      }
    },
    [showToast]
  );

  // 1. Load awal + Subscribe Supabase Realtime
  useEffect(() => {
    isInitialCloudLoaded.current = false;
    isRemoteUpdate.current = true;
    setAppData(loadLocalRoomData(roomId));
    fetchFromSupabase(roomId, false);

    if (!isSupabaseConfigured || !supabase) return;

    const channel = supabase
      .channel(`room-sync-${roomId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'household_allocations',
          filter: `id=eq.${roomId}`,
        },
        (payload) => {
          const newRecord = payload.new;
          if (!newRecord || !validateAppData(newRecord.data)) return;
          if (newRecord.updated_at && newRecord.updated_at === lastLocalPushTimestamp.current) {
            return;
          }

          const normalized = normalizeAppData(newRecord.data);
          isRemoteUpdate.current = true;
          setAppData(normalized);
          localStorage.setItem(`${STORAGE_PREFIX}${roomId}`, JSON.stringify(normalized));
          setSyncStatus('synced');
          showToast('Data diperbarui dari perangkat lain');
        }
      )
      .subscribe();

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        fetchFromSupabase(roomId, false);
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      supabase.removeChannel(channel);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [roomId, fetchFromSupabase, showToast]);

  // 2. Auto-save ke LocalStorage & Supabase
  useEffect(() => {
    try {
      localStorage.setItem(`${STORAGE_PREFIX}${roomId}`, JSON.stringify(appData));
    } catch (e) {
      console.error('LocalStorage save failed:', e);
    }

    if (isRemoteUpdate.current) {
      isRemoteUpdate.current = false;
      return;
    }

    if (!isSupabaseConfigured || !supabase || !isInitialCloudLoaded.current) return;

    setSyncStatus('syncing');
    const timer = setTimeout(async () => {
      const nowIso = new Date().toISOString();
      lastLocalPushTimestamp.current = nowIso;

      const { error } = await supabase
        .from('household_allocations')
        .upsert({ id: roomId, data: appData, updated_at: nowIso });

      if (error) {
        console.error('Supabase upsert error:', error);
        setSyncStatus('error');
        showToast(`Gagal simpan ke cloud: ${error.message}`, 'error');
      } else {
        setSyncStatus('synced');
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [appData, roomId, showToast]);

  // Enrich items: memisahkan Pos Budget Terencana ('planned') vs Biaya Tak Terduga ('unplanned')
  const enrichedItems = useMemo(() => {
    return appData.allocations.map((item) => {
      const isUnplanned = item.type === 'unplanned';
      const paid = item.payments.reduce((sum, p) => sum + (Number(p.amount) || 0), 0);
      const target = isUnplanned ? 0 : Number(item.target) || 0;
      const remaining = isUnplanned ? 0 : Math.max(0, target - paid);
      const overpaid = !isUnplanned && paid > target ? paid - target : 0;
      const pct = isUnplanned
        ? 100
        : target > 0
        ? Math.min(100, Math.round((paid / target) * 1000) / 10)
        : 100;

      let status = 'Belum Lunas';
      if (isUnplanned) {
        status = 'Di Luar Budget';
      } else if (paid >= target && target > 0) {
        status = 'Lunas';
      } else if (paid > 0) {
        status = 'Sebagian';
      }

      return { ...item, isUnplanned, target, paid, remaining, overpaid, pct, status };
    });
  }, [appData.allocations]);

  // Ringkasan Dashboard dengan pemisahan Realisasi Target vs Kelebihan Bayar vs Biaya Tak Terduga
  const summary = useMemo(() => {
    const plannedItems = enrichedItems.filter((i) => !i.isUnplanned);
    const unplannedItems = enrichedItems.filter((i) => i.isUnplanned);

    const totalTagihan = plannedItems.reduce((s, i) => s + i.target, 0);
    const totalTerbayarTarget = plannedItems.reduce((s, i) => s + Math.min(i.target, i.paid), 0);
    const totalOverpaid = plannedItems.reduce((s, i) => s + i.overpaid, 0);
    const totalTerbayarAktual = plannedItems.reduce((s, i) => s + i.paid, 0);

    const sisaPembayaran = plannedItems.reduce((s, i) => s + i.remaining, 0);
    const progressPct = totalTagihan > 0 ? Math.min(100, Math.round((totalTerbayarTarget / totalTagihan) * 1000) / 10) : 0;
    const lunasCount = plannedItems.filter((i) => i.status === 'Lunas').length;
    const overpaidItems = plannedItems.filter((i) => i.overpaid > 0);

    const totalTakTerduga = unplannedItems.reduce((s, i) => s + i.paid, 0);
    const takTerdugaTxCount = unplannedItems.reduce((s, i) => s + i.payments.length, 0);
    const totalKasKeluar = totalTerbayarAktual + totalTakTerduga;

    const overallStatus =
      totalTerbayarTarget >= totalTagihan && totalTagihan > 0
        ? 'Lunas'
        : totalTerbayarTarget > 0
        ? 'Sebagian'
        : 'Belum Lunas';

    return {
      totalTagihan,
      totalTerbayarTarget,
      totalOverpaid,
      totalTerbayarAktual,
      sisaPembayaran,
      progressPct,
      lunasCount,
      overpaidItems,
      plannedCount: plannedItems.length,
      unplannedCount: unplannedItems.length,
      takTerdugaTxCount,
      totalTakTerduga,
      totalKasKeluar,
      overallStatus,
    };
  }, [enrichedItems]);

  const allPayments = useMemo(() => {
    const list = [];
    enrichedItems.forEach((item) => {
      item.payments.forEach((p) => {
        list.push({
          ...p,
          itemId: item.id,
          category: item.category,
          itemName: item.name,
          itemStatus: item.status,
          isUnplanned: item.isUnplanned,
        });
      });
    });
    return list.sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  }, [enrichedItems]);

  const categoryBreakdown = useMemo(() => {
    const map = {};
    enrichedItems
      .filter((i) => !i.isUnplanned)
      .forEach((item) => {
        if (!map[item.category]) map[item.category] = { category: item.category, target: 0, paid: 0 };
        map[item.category].target += item.target;
        map[item.category].paid += item.paid;
      });
    return Object.values(map).map((c) => ({
      ...c,
      remaining: Math.max(0, c.target - c.paid),
      pct: c.target > 0 ? Math.min(100, Math.round((c.paid / c.target) * 100)) : 100,
    }));
  }, [enrichedItems]);

  const filteredItems = useMemo(() => {
    return enrichedItems.filter((item) => {
      if (typeFilter === 'planned' && item.isUnplanned) return false;
      if (typeFilter === 'unplanned' && !item.isUnplanned) return false;

      const matchSearch =
        item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.category.toLowerCase().includes(searchQuery.toLowerCase());
      const matchStatus = statusFilter === 'ALL' || item.status === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [enrichedItems, typeFilter, searchQuery, statusFilter]);

  const moveAllocation = (itemId, direction) => {
    const currentIndex = filteredItems.findIndex((item) => item.id === itemId);
    const targetItem = filteredItems[currentIndex + direction];
    if (!targetItem) return;

    setAppData((prev) => {
      const sourceIndex = prev.allocations.findIndex((item) => item.id === itemId);
      const targetIndex = prev.allocations.findIndex((item) => item.id === targetItem.id);
      if (sourceIndex < 0 || targetIndex < 0) return prev;

      const allocations = [...prev.allocations];
      [allocations[sourceIndex], allocations[targetIndex]] = [
        allocations[targetIndex],
        allocations[sourceIndex],
      ];
      return { ...prev, allocations };
    });
  };

  const handleCopyShareLink = async () => {
    const shareUrl = `${window.location.origin}${window.location.pathname}?room=${encodeURIComponent(roomId)}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      showToast('Link berbagi disalin! Buka link ini di perangkat lain.');
    } catch {
      showToast(`Salin link ini: ${shareUrl}`);
    }
  };

  // CRUD Pembayaran
  const handleSavePayment = ({
    mode,
    itemId,
    unplannedName,
    unplannedCategory,
    paymentData,
    editPaymentId = null,
  }) => {
    if (!editPaymentId && mode === 'unplanned') {
      const cleanName = unplannedName.trim();
      const cleanCat = (unplannedCategory || '').trim() || 'Biaya Tak Terduga';
      if (!cleanName) return;

      setAppData((prev) => {
        const existingIndex = prev.allocations.findIndex(
          (it) => it.type === 'unplanned' && it.name.trim().toLowerCase() === cleanName.toLowerCase()
        );

        const newPay = { id: `pay-${Date.now()}`, ...paymentData };

        if (existingIndex >= 0) {
          return {
            ...prev,
            allocations: prev.allocations.map((it, idx) =>
              idx === existingIndex ? { ...it, payments: [...it.payments, newPay] } : it
            ),
          };
        }

        const newUnplannedItem = {
          id: `unplanned-${Date.now()}`,
          type: 'unplanned',
          category: cleanCat,
          name: cleanName,
          target: 0,
          notes: '',
          payments: [newPay],
        };

        return {
          ...prev,
          allocations: [...prev.allocations, newUnplannedItem],
        };
      });

      setPayModal({ open: false, itemId: '', editPayment: null, forceType: null });
      showToast('Biaya tak terduga berhasil dicatat');
      return;
    }

    setAppData((prev) => ({
      ...prev,
      allocations: prev.allocations.map((item) => {
        if (item.id !== itemId) return item;
        const updatedPayments = editPaymentId
          ? item.payments.map((p) => (p.id === editPaymentId ? { ...p, ...paymentData } : p))
          : [...item.payments, { id: `pay-${Date.now()}`, ...paymentData }];
        return { ...item, payments: updatedPayments };
      }),
    }));
    setPayModal({ open: false, itemId: '', editPayment: null, forceType: null });
    showToast(editPaymentId ? 'Data pembayaran diperbarui' : 'Pembayaran baru dicatat');
  };

  const handleDeletePayment = (itemId, paymentId) => {
    setConfirmModal({
      open: true,
      title: 'Hapus Histori Pembayaran?',
      message: 'Nominal pembayaran ini akan dihapus dan sisa tagihan akan otomatis dihitung ulang.',
      onConfirm: () => {
        setAppData((prev) => ({
          ...prev,
          allocations: prev.allocations.map((item) =>
            item.id === itemId ? { ...item, payments: item.payments.filter((p) => p.id !== paymentId) } : item
          ),
        }));
        setConfirmModal({ open: false });
        showToast('Pembayaran dihapus');
      },
    });
  };

  // CRUD Pos Tagihan / Tak Terduga
  const handleSaveItem = (formData, editId = null) => {
    const isUnplanned = formData.type === 'unplanned';
    setAppData((prev) => {
      if (editId) {
        return {
          ...prev,
          allocations: prev.allocations.map((item) =>
            item.id === editId
              ? {
                  ...item,
                  type: isUnplanned ? 'unplanned' : 'planned',
                  category: formData.category.trim(),
                  name: formData.name.trim(),
                  target: isUnplanned ? 0 : Number(formData.target),
                  notes: formData.notes || '',
                }
              : item
          ),
        };
      }
      const newItem = {
        id: `item-${Date.now()}`,
        type: isUnplanned ? 'unplanned' : 'planned',
        category: formData.category.trim(),
        name: formData.name.trim(),
        target: isUnplanned ? 0 : Number(formData.target),
        notes: formData.notes || '',
        payments: [],
      };
      return { ...prev, allocations: [...prev.allocations, newItem] };
    });
    setItemModal({ open: false, editItem: null });
    showToast(editId ? 'Pos alokasi diperbarui' : 'Pos alokasi baru ditambahkan');
  };

  const handleDeleteItem = (itemId, itemName) => {
    setConfirmModal({
      open: true,
      title: `Hapus Pos "${itemName}"?`,
      message: 'Seluruh histori pembayaran pada pos ini juga akan dihapus.',
      onConfirm: () => {
        setAppData((prev) => ({
          ...prev,
          allocations: prev.allocations.filter((i) => i.id !== itemId),
        }));
        setConfirmModal({ open: false });
        showToast('Pos alokasi dihapus');
      },
    });
  };

  // JSON Export & Import
  const handleExportJSON = () => {
    const blob = new Blob([JSON.stringify(appData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `backup-alokasi-${roomId}-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Backup JSON berhasil diunduh');
  };

  const handleImportJSONFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const parsed = JSON.parse(evt.target.result);
        if (!validateAppData(parsed)) {
          showToast('Struktur file JSON tidak valid!', 'error');
          return;
        }
        setConfirmModal({
          open: true,
          title: 'Timpa Data Saat Ini?',
          message: `File "${file.name}" berisi ${parsed.allocations.length} pos alokasi. Data lama akan digantikan.`,
          onConfirm: () => {
            setAppData(normalizeAppData(parsed));
            setConfirmModal({ open: false });
            showToast('Data JSON berhasil dipulihkan');
          },
        });
      } catch {
        showToast('Gagal membaca file JSON', 'error');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  // Excel Export (.xlsx)
  const handleExportExcel = () => {
    const wb = XLSX.utils.book_new();

    const summaryRows = [
      ['LAPORAN RINGKASAN PEMBAYARAN & ALOKASI RUMAH TANGGA'],
      ['Kode Ruang', roomId],
      ['Tanggal Cetak', formatDateID(new Date().toISOString().slice(0, 10))],
      [],
      ['Keterangan', 'Nilai'],
      ['Total Tagihan / Alokasi (Budget)', summary.totalTagihan],
      ['Terbayar Sesuai Target (Pos Rutin)', summary.totalTerbayarTarget],
      ['Kelebihan Bayar (Pos Rutin)', summary.totalOverpaid],
      ['Sisa Pembayaran (Pos Rutin)', summary.sisaPembayaran],
      ['Biaya Tak Terduga (Di Luar Budget)', summary.totalTakTerduga],
      ['Total Kas Keluar Keseluruhan', summary.totalKasKeluar],
      ['Persentase Progres Budget (%)', `${summary.progressPct}%`],
      ['Status Budget', summary.overallStatus],
      [],
      ['DETAIL ALOKASI PER POS'],
      ['Tipe Pos', 'Kategori Pos', 'Nama Pos / Tagihan', 'Target Anggaran (Rp)', 'Realisasi Aktual (Rp)', 'Sisa Anggaran (Rp)', 'Lebih Bayar (Rp)', 'Progres (%)', 'Status'],
      ...enrichedItems.map((i) => [
        i.isUnplanned ? 'Tak Terduga' : 'Pos Budget',
        i.category,
        i.name,
        i.isUnplanned ? 0 : i.target,
        i.paid,
        i.isUnplanned ? 0 : i.remaining,
        i.isUnplanned ? 0 : i.overpaid,
        i.isUnplanned ? '-' : `${i.pct}%`,
        i.status,
      ]),
    ];

    const wsSummary = XLSX.utils.aoa_to_sheet(summaryRows);
    wsSummary['!cols'] = [{ wch: 16 }, { wch: 22 }, { wch: 36 }, { wch: 22 }, { wch: 22 }, { wch: 22 }, { wch: 18 }, { wch: 14 }, { wch: 16 }];
    for (let r = 6; r <= 11; r++) {
      if (wsSummary[`B${r}`]) wsSummary[`B${r}`].z = '"Rp"#,##0';
    }
    for (let r = 17; r <= 16 + enrichedItems.length; r++) {
      ['D', 'E', 'F', 'G'].forEach((col) => {
        if (wsSummary[`${col}${r}`]) wsSummary[`${col}${r}`].z = '"Rp"#,##0';
      });
    }

    const historyRows = [
      ['HISTORI TRANSAKSI PEMBAYARAN'],
      [],
      ['Tanggal Pembayaran', 'Tipe Pos', 'Kategori Pos', 'Nama Pos / Tagihan', 'Nominal Pembayaran (Rp)', 'Status Pos', 'Catatan'],
      ...allPayments.map((p) => [
        formatDateID(p.date),
        p.isUnplanned ? 'Tak Terduga' : 'Pos Budget',
        p.category,
        p.itemName,
        Number(p.amount) || 0,
        p.itemStatus,
        p.note || '-',
      ]),
    ];

    const wsHistory = XLSX.utils.aoa_to_sheet(historyRows);
    wsHistory['!cols'] = [{ wch: 20 }, { wch: 16 }, { wch: 20 }, { wch: 34 }, { wch: 24 }, { wch: 16 }, { wch: 28 }];
    for (let r = 4; r <= 3 + allPayments.length; r++) {
      if (wsHistory[`E${r}`]) wsHistory[`E${r}`].z = '"Rp"#,##0';
    }

    XLSX.utils.book_append_sheet(wb, wsSummary, 'Ringkasan & Alokasi');
    XLSX.utils.book_append_sheet(wb, wsHistory, 'Histori Pembayaran');
    XLSX.writeFile(wb, `Laporan-Alokasi-${roomId}-${new Date().toISOString().slice(0, 10)}.xlsx`);
    showToast('Laporan Excel (.xlsx) berhasil diunduh');
  };

  // Reset Data ke Awal
  const handleResetData = () => {
    setConfirmModal({
      open: true,
      title: 'Reset Seluruh Data?',
      message: 'Semua perubahan dan riwayat pembayaran akan dihapus. Daftar pos dikembalikan ke data awal dengan nilai terbayar Rp 0.',
      onConfirm: async () => {
        const freshData = createFreshInitialData();
        freshData.allocations = freshData.allocations.map((item) => ({
          ...item,
          payments: [],
        }));
        setExpandedRow(null);
        setSearchQuery('');
        setTypeFilter('ALL');
        setStatusFilter('ALL');
        setConfirmModal({ open: false, title: '', message: '', onConfirm: null });

        isRemoteUpdate.current = true;
        setAppData(freshData);
        try {
          localStorage.setItem(`${STORAGE_PREFIX}${roomId}`, JSON.stringify(freshData));
        } catch (error) {
          console.error('LocalStorage reset failed:', error);
        }

        if (isSupabaseConfigured && supabase) {
          setSyncStatus('syncing');
          const nowIso = new Date().toISOString();
          lastLocalPushTimestamp.current = nowIso;
          const { error } = await supabase
            .from('household_allocations')
            .upsert({ id: roomId, data: freshData, updated_at: nowIso });

          if (error) {
            setSyncStatus('error');
            showToast(`Gagal menyimpan reset ke cloud: ${error.message}`, 'error');
            return;
          }
          setSyncStatus('synced');
        }

        showToast('Data berhasil dikembalikan ke pengaturan awal dengan nilai terbayar Rp 0.');
      },
    });
  };

  const StatusBadge = ({ status }) => {
    const styles = {
      Lunas: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      Sebagian: 'bg-blue-50 text-[#10214B] border-blue-200',
      'Belum Lunas': 'bg-slate-100 text-slate-700 border-slate-200',
      'Di Luar Budget': 'bg-amber-100 text-amber-800 border-amber-300',
    };
    return (
      <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold border shrink-0 ${styles[status] || styles['Belum Lunas']}`}>
        {status === 'Di Luar Budget' && <Flame className="w-3 h-3 text-amber-600" />}
        {status}
      </span>
    );
  };

  const SyncBadge = () => {
    if (syncStatus === 'synced') {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-500/20 text-emerald-200 border border-emerald-400/30">
          <Cloud className="w-3.5 h-3.5" /> Cloud ({roomId})
        </span>
      );
    }
    if (syncStatus === 'syncing' || syncStatus === 'connecting') {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-amber-400/20 text-amber-200 border border-amber-300/30">
          <Cloud className="w-3.5 h-3.5 animate-pulse" /> Menyimpan...
        </span>
      );
    }
    if (syncStatus === 'error') {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-rose-500/20 text-rose-200 border border-rose-400/30">
          <CloudOff className="w-3.5 h-3.5" /> Gagal Cloud
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-amber-500/20 text-amber-200 border border-amber-400/30">
        <CloudOff className="w-3.5 h-3.5" /> Mode Lokal
      </span>
    );
  };

  const unplannedSuggestions = useMemo(
    () => enrichedItems.filter((i) => i.isUnplanned),
    [enrichedItems]
  );

  return (
    <div
      className="app-shell min-h-screen text-[#10214B] font-sans pb-16 bg-cover bg-top bg-fixed bg-no-repeat"
      style={{
        backgroundImage: `linear-gradient(rgba(250, 247, 240, 0.65), rgba(250, 247, 240, 0.72)), url('/logo-alokasiku.jpg')`,
      }}
    >
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 px-4 py-3 rounded-xl shadow-lg bg-[#10214B] text-white text-sm border border-[#D4AF37]/40">
          {toast.type === 'error' ? <AlertCircle className="w-4 h-4 text-rose-400" /> : <Check className="w-4 h-4 text-[#D4AF37]" />}
          <span>{toast.message}</span>
        </div>
      )}

      {/* Header: 1 Baris Ringkas di Mobile, Lengkap di Desktop */}
      <header className="sticky top-0 z-30 bg-[#10214B]/90 backdrop-blur-md text-white shadow-md border-b border-[#D4AF37]/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
          {/* Kiri: Logo Kartun + Judul + Badge Cloud (Desktop) */}
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 shrink-0 rounded-full bg-[#FAF7F0] ring-2 ring-[#D4AF37] overflow-hidden flex items-center justify-center shadow-md">
              {!logoError ? (
                <img
                  src={BRAND_LOGO_PATH}
                  alt="Logo AlokasiKu"
                  onError={() => setLogoError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <Sparkles className="w-5 h-5 text-[#10214B]" />
              )}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-base sm:text-lg font-extrabold tracking-tight leading-none text-white">
                  AlokasiKu
                </h1>
                <div className="hidden sm:block">
                  <SyncBadge />
                </div>
              </div>
              <p className="text-[11px] text-amber-200/85 mt-0.5 hidden sm:block">
                Monitoring Progres Pembayaran Rumah Tangga
              </p>
            </div>
          </div>

          {/* Kanan Mobile: Hanya Tombol + Bayar */}
          <button
            type="button"
            onClick={() =>
              setPayModal({
                open: true,
                itemId: enrichedItems.find((i) => !i.isUnplanned && i.remaining > 0)?.id || enrichedItems[0]?.id || '',
                editPayment: null,
                forceType: null,
              })
            }
            className="sm:hidden shrink-0 inline-flex min-h-9 items-center justify-center gap-1 px-3.5 py-1.5 rounded-xl text-xs font-bold bg-gradient-to-r from-[#D4AF37] to-amber-500 hover:from-amber-400 hover:to-amber-600 text-[#10214B] shadow-sm transition"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Bayar</span>
          </button>

          {/* Kanan Desktop: Semua Tombol Aksi */}
          <div className="hidden sm:flex items-center justify-end gap-2">
            {isSupabaseConfigured && (
              <button
                type="button"
                onClick={() => fetchFromSupabase(roomId, true)}
                title="Muat Ulang Data Terbaru dari Cloud"
                className="inline-flex min-h-10 items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-white/10 hover:bg-white/20 text-slate-100 transition"
              >
                <RefreshCw className={`w-3.5 h-3.5 text-[#D4AF37] ${syncStatus === 'connecting' || syncStatus === 'syncing' ? 'animate-spin' : ''}`} />
                <span className="hidden lg:inline">Refresh</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleCopyShareLink}
              title="Salin Link Ruang"
              className="inline-flex min-h-10 items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-white/10 hover:bg-white/20 text-slate-100 transition"
            >
              <Share2 className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span className="hidden md:inline">Bagikan</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setRoomInput(roomId);
                setRoomModalOpen(true);
              }}
              title="Ganti Kode Ruang"
              className="inline-flex min-h-10 items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-white/10 hover:bg-white/20 text-slate-100 transition"
            >
              <span>Ruang</span>
            </button>
            <button
              type="button"
              onClick={handleExportExcel}
              className="inline-flex min-h-10 items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-white/10 hover:bg-white/20 text-slate-100 transition"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span className="hidden md:inline">Excel</span>
            </button>
            <button
              type="button"
              onClick={handleExportJSON}
              className="inline-flex min-h-10 items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-white/10 hover:bg-white/20 text-slate-100 transition"
            >
              <Download className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span className="hidden md:inline">Backup</span>
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex min-h-10 items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-white/10 hover:bg-white/20 text-slate-100 transition"
            >
              <Upload className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span className="hidden md:inline">Restore</span>
            </button>
            <input ref={fileInputRef} type="file" accept=".json" onChange={handleImportJSONFile} className="hidden" />
            <button
              type="button"
              onClick={() =>
                setPayModal({
                  open: true,
                  itemId: enrichedItems.find((i) => !i.isUnplanned && i.remaining > 0)?.id || enrichedItems[0]?.id || '',
                  editPayment: null,
                  forceType: null,
                })
              }
              className="inline-flex min-h-10 items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold bg-gradient-to-r from-[#D4AF37] to-amber-500 hover:from-amber-400 hover:to-amber-600 text-[#10214B] shadow-sm transition"
            >
              <Plus className="w-4 h-4" />
              <span>Catat Bayar</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 sm:pt-6 space-y-5 sm:space-y-6">
        {/* Navigation Tabs + Tombol Titik Tiga (Mobile) sejajar dengan Dashboard */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex-1 sm:flex-initial flex items-center overflow-x-auto p-1 rounded-xl bg-amber-100/75 backdrop-blur-xs border border-amber-200/80">
            {[
              { id: 'dashboard', label: 'Dashboard' },
              { id: 'allocations', label: `Pos Tagihan (${enrichedItems.length})` },
              { id: 'history', label: `Histori (${allPayments.length})` },
            ].map((tab) => (
              <button
                type="button"
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`shrink-0 px-2.5 sm:px-4 py-1.5 sm:py-2 rounded-lg text-xs sm:text-sm font-semibold transition ${
                  activeTab === tab.id
                    ? 'bg-[#10214B] text-white shadow-sm'
                    : 'text-[#10214B]/80 hover:text-[#10214B]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Menu Titik Tiga khusus Mobile sejajar tab navigasi */}
          <div className="relative sm:hidden shrink-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Menu Lainnya"
              className="relative inline-flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100/85 backdrop-blur-xs border border-amber-300/80 text-[#10214B] shadow-xs hover:bg-amber-200/80 transition"
            >
              <MoreVertical className="w-4 h-4" />
              <span
                className={`absolute top-1.5 right-1.5 w-2 h-2 rounded-full ring-2 ring-white ${
                  syncStatus === 'synced'
                    ? 'bg-emerald-500'
                    : syncStatus === 'connecting' || syncStatus === 'syncing'
                    ? 'bg-amber-500 animate-pulse'
                    : 'bg-rose-500'
                }`}
              />
            </button>

            {mobileMenuOpen && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setMobileMenuOpen(false)} />
                <div className="absolute right-0 mt-2 w-56 rounded-2xl bg-white/95 backdrop-blur-md text-[#10214B] shadow-xl border border-amber-200 py-1.5 z-50 text-xs font-semibold">
                  <div className="px-3.5 py-2 border-b border-slate-100 bg-[#FAF7F0]">
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                      Status Sinkronisasi
                    </span>
                    <div className="inline-flex rounded-full bg-[#10214B] px-1.5 py-0.5">
                      <SyncBadge />
                    </div>
                  </div>

                  {isSupabaseConfigured && (
                    <button
                      type="button"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        fetchFromSupabase(roomId, true);
                      }}
                      className="w-full px-3.5 py-2.5 text-left flex items-center gap-2.5 hover:bg-amber-50 transition"
                    >
                      <RefreshCw className={`w-4 h-4 text-[#D4AF37] ${syncStatus === 'connecting' || syncStatus === 'syncing' ? 'animate-spin' : ''}`} />
                      <span>Refresh Data Cloud</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      handleCopyShareLink();
                    }}
                    className="w-full px-3.5 py-2.5 text-left flex items-center gap-2.5 hover:bg-amber-50 transition"
                  >
                    <Share2 className="w-4 h-4 text-[#10214B]" />
                    <span>Bagikan Link Ruang</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      setRoomInput(roomId);
                      setRoomModalOpen(true);
                    }}
                    className="w-full px-3.5 py-2.5 text-left flex items-center gap-2.5 hover:bg-amber-50 transition"
                  >
                    <KeyRound className="w-4 h-4 text-[#10214B]" />
                    <span>Ganti Kode Ruang</span>
                  </button>

                  <div className="my-1 border-t border-slate-100" />

                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      handleExportExcel();
                    }}
                    className="w-full px-3.5 py-2.5 text-left flex items-center gap-2.5 hover:bg-amber-50 transition"
                  >
                    <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
                    <span>Export Excel</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      handleExportJSON();
                    }}
                    className="w-full px-3.5 py-2.5 text-left flex items-center gap-2.5 hover:bg-amber-50 transition"
                  >
                    <Download className="w-4 h-4 text-[#10214B]" />
                    <span>Backup JSON</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      fileInputRef.current?.click();
                    }}
                    className="w-full px-3.5 py-2.5 text-left flex items-center gap-2.5 hover:bg-amber-50 transition"
                  >
                    <Upload className="w-4 h-4 text-slate-600" />
                    <span>Restore JSON</span>
                  </button>

                  <div className="my-1 border-t border-slate-100" />

                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      handleResetData();
                    }}
                    className="w-full px-3.5 py-2.5 text-left flex items-center gap-2.5 text-rose-600 hover:bg-rose-50 transition"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>Reset Data Awal</span>
                  </button>
                </div>
              </>
            )}
          </div>

          {/* Tombol Reset Data Awal khusus Desktop */}
          <button
            type="button"
            onClick={handleResetData}
            className="hidden sm:inline-flex min-h-10 items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-600 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Data Awal
          </button>
        </div>

        {/* KPI Cards: 4 Kartu Utama Budget + 1 Kartu Biaya Tak Terduga */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="glass-card rounded-2xl p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Total Tagihan</span>
              <div className="w-8 h-8 rounded-lg bg-blue-50 text-[#10214B] flex items-center justify-center">
                <Wallet className="w-4 h-4" />
              </div>
            </div>
            <p className="mt-3 text-xl xl:text-2xl font-bold text-[#10214B]">{formatIDR(summary.totalTagihan)}</p>
            <p className="mt-1 text-xs text-slate-500">{summary.plannedCount} pos alokasi rutin</p>
          </div>

          <div className="glass-card rounded-2xl p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Sudah Dibayar</span>
              <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <CheckCircle2 className="w-4 h-4" />
              </div>
            </div>
            <p className="mt-3 text-xl xl:text-2xl font-bold text-emerald-600">
              {formatIDR(summary.totalTerbayarTarget)}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {summary.lunasCount} dari {summary.plannedCount} pos lunas
            </p>
            {summary.totalOverpaid > 0 && (
              <div className="mt-2 pt-2 border-t border-amber-100 flex items-center justify-between text-[11px] font-semibold text-amber-700">
                <span>Kelebihan bayar ({summary.overpaidItems.length} pos):</span>
                <span>+{formatIDR(summary.totalOverpaid)}</span>
              </div>
            )}
          </div>

          <div className="glass-card rounded-2xl p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Sisa Pembayaran</span>
              <div className="w-8 h-8 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center">
                <Clock className="w-4 h-4" />
              </div>
            </div>
            <p className="mt-3 text-xl xl:text-2xl font-bold text-rose-600">{formatIDR(summary.sisaPembayaran)}</p>
            <p className="mt-1 text-xs text-slate-500">Target budget belum lunas</p>
          </div>

          {/* Kartu Biaya Tak Terduga (Di Luar Budget) */}
          <div className="glass-card-amber rounded-2xl p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-amber-900">Biaya Tak Terduga</span>
              <button
                type="button"
                onClick={() =>
                  setPayModal({
                    open: true,
                    itemId: '',
                    editPayment: null,
                    forceType: 'unplanned',
                  })
                }
                title="Tambah Biaya Tak Terduga"
                className="w-8 h-8 rounded-lg bg-amber-200 hover:bg-amber-300 text-amber-900 flex items-center justify-center transition"
              >
                <Flame className="w-4 h-4" />
              </button>
            </div>
            <p className="mt-3 text-xl xl:text-2xl font-bold text-amber-800">{formatIDR(summary.totalTakTerduga)}</p>
            <p className="mt-1 text-xs text-amber-900/80">
              {summary.unplannedCount} pos ({summary.takTerdugaTxCount} transaksi) di luar budget
            </p>
          </div>

          {/* Progres Pelunasan + Total Kas Keluar */}
          <div className="glass-card-navy text-white rounded-2xl p-5 flex flex-col justify-between sm:col-span-2 lg:col-span-1">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-amber-200/90">Progres Budget</span>
              <StatusBadge status={summary.overallStatus} />
            </div>
            <div className="mt-3">
              <div className="flex items-baseline justify-between mb-1.5">
                <span className="text-2xl font-bold text-white">{summary.progressPct}%</span>
                <span className="text-xs text-amber-200/80">Terealisasi</span>
              </div>
              <div className="w-full h-2.5 bg-white/15 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#D4AF37] to-amber-400 rounded-full transition-all duration-500"
                  style={{ width: `${summary.progressPct}%` }}
                />
              </div>
              <p className="mt-2.5 pt-2 border-t border-white/15 text-[11px] text-amber-100/85 flex items-center justify-between">
                <span>Total Kas Keluar:</span>
                <strong className="text-white">{formatIDR(summary.totalKasKeluar)}</strong>
              </p>
            </div>
          </div>
        </section>

        {/* Banner Info Kelebihan Bayar */}
        {summary.overpaidItems.length > 0 && (
          <div className="rounded-2xl glass-card-amber px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
            <div className="flex items-start sm:items-center gap-2 text-amber-950">
              <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5 sm:mt-0" />
              <div>
                <span className="font-bold">Info Kelebihan Bayar ({formatIDR(summary.totalOverpaid)}): </span>
                <span>
                  {summary.overpaidItems
                    .map((item) => `${item.category} - ${item.name} (+${formatIDR(item.overpaid)})`)
                    .join(', ')}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('allocations')}
              className="shrink-0 font-bold text-[#10214B] hover:underline self-end sm:self-auto"
            >
              Cek di Pos Tagihan →
            </button>
          </div>
        )}

        {/* DASHBOARD TAB */}
        {activeTab === 'dashboard' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 glass-card rounded-2xl p-5 sm:p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-base font-bold text-[#10214B]">Progres per Kategori Pos</h2>
                  <p className="text-xs text-slate-500">Perbandingan realisasi aktual terhadap target anggaran</p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('allocations')}
                  className="text-xs font-semibold text-[#10214B] hover:text-amber-700"
                >
                  Lihat Semua Pos →
                </button>
              </div>
              <div className="space-y-4 max-h-[560px] overflow-y-auto pr-1">
                {categoryBreakdown.map((cat) => (
                  <div key={cat.category} className="p-3.5 rounded-xl bg-white/60 backdrop-blur-xs border border-white/70">
                    <div className="flex items-center justify-between text-sm mb-1.5">
                      <span className="font-semibold text-[#10214B]">{cat.category}</span>
                      <div className="text-right">
                        <span className="font-bold text-[#10214B]">{formatIDR(cat.paid)}</span>
                        <span className="text-slate-400 text-xs"> / {formatIDR(cat.target)}</span>
                      </div>
                    </div>
                    <div className="w-full h-2 bg-slate-200/80 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          cat.pct >= 100 ? 'bg-emerald-500' : 'bg-gradient-to-r from-[#10214B] to-blue-600'
                        }`}
                        style={{ width: `${cat.pct}%` }}
                      />
                    </div>
                    <div className="flex justify-between mt-1.5 text-[11px] text-slate-500">
                      <span>{cat.pct}% selesai</span>
                      <span>{cat.remaining > 0 ? `Sisa ${formatIDR(cat.remaining)}` : 'Lunas'}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-6">
              {/* Kartu Khusus Pos Kelebihan Bayar */}
              {summary.overpaidItems.length > 0 && (
                <div className="glass-card-amber rounded-2xl p-5">
                  <div className="flex items-center justify-between mb-1 gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                      <h2 className="text-base font-bold text-amber-950 truncate">
                        Pos Kelebihan Bayar ({summary.overpaidItems.length})
                      </h2>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-200 text-amber-950 shrink-0">
                      +{formatIDR(summary.totalOverpaid)}
                    </span>
                  </div>
                  <p className="text-xs text-amber-900/80 mb-3">
                    Realisasi melebihi target budget awal. Ubah tipe ke Tak Terduga jika ini pengeluaran insidental.
                  </p>

                  <div className="space-y-2.5">
                    {summary.overpaidItems.map((item) => (
                      <div
                        key={item.id}
                        className="p-3 rounded-xl border border-amber-200/80 bg-white/75 flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-[#10214B] truncate">
                            {item.category} — {item.name}
                          </p>
                          <p className="text-[11px] text-slate-500 mt-0.5">
                            Target {formatIDR(item.target)} • Terbayar{' '}
                            <span className="font-semibold text-slate-700">{formatIDR(item.paid)}</span>
                          </p>
                          <p className="text-xs text-amber-700 font-bold mt-0.5">
                            Lebih: +{formatIDR(item.overpaid)}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setItemModal({ open: true, editItem: item })}
                          title="Edit Pos / Pindah ke Tak Terduga"
                          className="px-2.5 py-1.5 rounded-lg bg-amber-100 text-amber-950 hover:bg-amber-200 text-xs font-semibold transition shrink-0"
                        >
                          Edit Pos
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="glass-card rounded-2xl p-5">
                <h2 className="text-base font-bold text-[#10214B] mb-1">Perlu Dilunasi</h2>
                <p className="text-xs text-slate-500 mb-3">Pos budget dengan sisa tagihan belum dibayar</p>
                {enrichedItems.filter((i) => !i.isUnplanned && i.remaining > 0).length === 0 ? (
                  <div className="p-4 rounded-xl bg-emerald-50/80 text-emerald-700 text-xs font-medium text-center">
                    Semua pos alokasi budget bulan ini sudah lunas!
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {enrichedItems
                      .filter((i) => !i.isUnplanned && i.remaining > 0)
                      .map((item) => (
                        <div key={item.id} className="p-3 rounded-xl border border-white/70 bg-white/60 backdrop-blur-xs flex items-center justify-between gap-2">
                          <div>
                            <p className="text-xs font-semibold text-[#10214B]">{item.category} — {item.name}</p>
                            <p className="text-xs text-rose-600 font-bold mt-0.5">Sisa: {formatIDR(item.remaining)}</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => setPayModal({ open: true, itemId: item.id, editPayment: null, forceType: null })}
                            className="px-2.5 py-1.5 rounded-lg bg-[#10214B] text-white text-xs font-semibold hover:bg-blue-900 transition shrink-0"
                          >
                            Bayar
                          </button>
                        </div>
                      ))}
                  </div>
                )}
              </div>

              <div className="glass-card rounded-2xl p-5">
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-base font-bold text-[#10214B]">Pembayaran Terbaru</h2>
                  <button type="button" onClick={() => setActiveTab('history')} className="text-xs font-semibold text-[#10214B] hover:text-amber-700">
                    Semua →
                  </button>
                </div>
                <div className="space-y-2.5">
                  {allPayments.slice(0, 5).map((p) => (
                    <div key={p.id} className="flex items-center justify-between py-2 border-b border-slate-200/60 last:border-0 gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <p className="text-xs font-semibold text-[#10214B]">{p.category} ({p.itemName})</p>
                          {p.isUnplanned && (
                            <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-amber-100 text-amber-800">
                              Tak Terduga
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-400">{formatDateID(p.date)}</p>
                      </div>
                      <span className={`text-xs font-bold shrink-0 ${p.isUnplanned ? 'text-amber-700' : 'text-emerald-600'}`}>
                        +{formatIDR(p.amount)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ALLOCATIONS TAB */}
        {activeTab === 'allocations' && (
          <section className="glass-card rounded-2xl overflow-hidden">
            <div className="p-4 sm:p-5 border-b border-white/60 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                {/* Filter Pil Tipe Pos */}
                <div className="inline-flex rounded-xl bg-white/65 p-1 self-start border border-white/80">
                  <button
                    type="button"
                    onClick={() => setTypeFilter('ALL')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                      typeFilter === 'ALL' ? 'bg-[#10214B] text-white shadow-sm' : 'text-slate-600'
                    }`}
                  >
                    Semua ({enrichedItems.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setTypeFilter('planned')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                      typeFilter === 'planned' ? 'bg-[#10214B] text-white shadow-sm' : 'text-slate-600'
                    }`}
                  >
                    Pos Budget ({summary.plannedCount})
                  </button>
                  <button
                    type="button"
                    onClick={() => setTypeFilter('unplanned')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                      typeFilter === 'unplanned' ? 'bg-amber-600 text-white shadow-sm' : 'text-amber-900'
                    }`}
                  >
                    Tak Terduga ({summary.unplannedCount})
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setItemModal({ open: true, editItem: null })}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-[#10214B] text-white hover:bg-blue-900 transition"
                >
                  <Plus className="w-4 h-4" />
                  Tambah Pos Baru
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="relative flex-1 min-w-[200px] max-w-xs">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Cari kategori atau nama pos..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm rounded-xl border border-amber-200 focus:outline-none focus:ring-2 focus:ring-[#10214B] bg-white/80"
                  />
                </div>
                {typeFilter !== 'unplanned' && (
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="px-3 py-2 text-xs sm:text-sm rounded-xl border border-amber-200 bg-white/80 focus:outline-none focus:ring-2 focus:ring-[#10214B]"
                  >
                    <option value="ALL">Semua Status</option>
                    <option value="Lunas">Lunas</option>
                    <option value="Sebagian">Sebagian</option>
                    <option value="Belum Lunas">Belum Lunas</option>
                    <option value="Di Luar Budget">Di Luar Budget</option>
                  </select>
                )}
              </div>
            </div>

            <div className="hidden lg:block overflow-x-auto">
              <table className="w-full min-w-[1000px] text-left border-collapse">
                <thead>
                  <tr className="bg-white/50 border-b border-white/70 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    <th className="py-3.5 px-4">Kategori & Nama Pos</th>
                    <th className="py-3.5 px-4 text-right">Target Anggaran</th>
                    <th className="py-3.5 px-4 text-right">Sudah Dibayar</th>
                    <th className="py-3.5 px-4 text-right">Sisa Tagihan</th>
                    <th className="py-3.5 px-4 w-36">Progres</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-4 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/50 text-xs sm:text-sm">
                  {filteredItems.map((item, index) => (
                    <React.Fragment key={item.id}>
                      <tr className={item.isUnplanned ? 'bg-amber-50/40 hover:bg-amber-50/70 transition' : 'hover:bg-white/40 transition'}>
                        <td className="py-3.5 px-4">
                          <span className={`text-[11px] font-semibold uppercase ${item.isUnplanned ? 'text-amber-700' : 'text-blue-800'}`}>
                            {item.category}
                          </span>
                          <p className="font-semibold text-[#10214B]">{item.name}</p>
                        </td>
                        <td className="py-3.5 px-4 text-right font-medium">
                          {item.isUnplanned ? <span className="text-slate-400">-</span> : formatIDR(item.target)}
                        </td>
                        <td className={`py-3.5 px-4 text-right font-semibold ${item.isUnplanned ? 'text-amber-700' : 'text-emerald-600'}`}>
                          <div>{formatIDR(item.paid)}</div>
                          {item.overpaid > 0 && (
                            <span className="block text-[10px] font-semibold text-amber-700">
                              +{formatIDR(item.overpaid)} dari target
                            </span>
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-right font-semibold text-rose-600">
                          {item.isUnplanned ? <span className="text-slate-400">-</span> : formatIDR(item.remaining)}
                        </td>
                        <td className="py-3.5 px-4">
                          {item.isUnplanned ? (
                            <span className="text-xs font-medium text-amber-700">{item.payments.length} transaksi</span>
                          ) : (
                            <div className="flex items-center gap-2">
                              <div className="w-full h-2 bg-slate-200/80 rounded-full overflow-hidden">
                                <div
                                  className={`h-full rounded-full ${item.pct >= 100 ? 'bg-emerald-500' : 'bg-[#10214B]'}`}
                                  style={{ width: `${item.pct}%` }}
                                />
                              </div>
                              <span className="text-xs font-semibold text-slate-600 w-10 text-right">{item.pct}%</span>
                            </div>
                          )}
                        </td>
                        <td className="py-3.5 px-4">
                          <StatusBadge status={item.status} />
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => moveAllocation(item.id, -1)}
                              disabled={index === 0}
                              title="Naikkan urutan pos"
                              aria-label={`Naikkan urutan ${item.name}`}
                              className="min-h-10 min-w-10 inline-flex items-center justify-center rounded-lg text-slate-500 hover:text-[#10214B] hover:bg-amber-100/70 disabled:opacity-30 disabled:cursor-not-allowed transition"
                            >
                              <ArrowUp className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => moveAllocation(item.id, 1)}
                              disabled={index === filteredItems.length - 1}
                              title="Turunkan urutan pos"
                              aria-label={`Turunkan urutan ${item.name}`}
                              className="min-h-10 min-w-10 inline-flex items-center justify-center rounded-lg text-slate-500 hover:text-[#10214B] hover:bg-amber-100/70 disabled:opacity-30 disabled:cursor-not-allowed transition"
                            >
                              <ArrowDown className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setPayModal({ open: true, itemId: item.id, editPayment: null, forceType: null })}
                              title="Tambah Pembayaran"
                              className="px-2.5 py-1 rounded-lg bg-amber-100 text-[#10214B] hover:bg-amber-200 text-xs font-semibold transition"
                            >
                              + Bayar
                            </button>
                            <button
                              type="button"
                              onClick={() => setExpandedRow(expandedRow === item.id ? null : item.id)}
                              title="Lihat Riwayat Pos"
                              className="p-1.5 rounded-lg text-slate-500 hover:bg-amber-100/70 transition"
                            >
                              {expandedRow === item.id ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                            </button>
                            <button
                              type="button"
                              onClick={() => setItemModal({ open: true, editItem: item })}
                              title="Edit Pos"
                              className="p-1.5 rounded-lg text-slate-500 hover:text-[#10214B] hover:bg-slate-100 transition"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteItem(item.id, item.name)}
                              title="Hapus Pos"
                              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                      {expandedRow === item.id && (
                        <tr className="bg-white/40">
                          <td colSpan={7} className="px-6 py-3">
                            <p className="text-xs font-bold text-[#10214B] mb-2">Riwayat Pembayaran ({item.payments.length}):</p>
                            {item.payments.length === 0 ? (
                              <p className="text-xs text-slate-400">Belum ada transaksi pembayaran pada pos ini.</p>
                            ) : (
                              <div className="space-y-1.5">
                                {item.payments.map((p) => (
                                  <div key={p.id} className="flex items-center justify-between bg-white/80 px-3 py-2 rounded-lg border border-amber-200/70 text-xs">
                                    <div className="flex items-center gap-3">
                                      <span className="font-medium text-slate-500">{formatDateID(p.date)}</span>
                                      <span className="font-bold text-emerald-600">{formatIDR(p.amount)}</span>
                                      {p.note && <span className="text-slate-400">— {p.note}</span>}
                                    </div>
                                    <div className="flex items-center gap-1">
                                      <button
                                        type="button"
                                        onClick={() => setPayModal({ open: true, itemId: item.id, editPayment: p, forceType: null })}
                                        className="p-1 text-slate-500 hover:text-[#10214B]"
                                      >
                                        <Pencil className="w-3.5 h-3.5" />
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => handleDeletePayment(item.id, p.id)}
                                        className="p-1 text-slate-400 hover:text-rose-600"
                                      >
                                        <Trash2 className="w-3.5 h-3.5" />
                                      </button>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="lg:hidden p-3 sm:p-4 space-y-3">
              {filteredItems.map((item) => (
                <article
                  key={item.id}
                  className={`rounded-2xl border p-4 shadow-sm ${
                    item.isUnplanned
                      ? 'border-amber-300/80 bg-amber-50/60'
                      : 'border-white/75 bg-white/55 backdrop-blur-xs'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <span className={`text-[11px] font-semibold uppercase tracking-wide ${item.isUnplanned ? 'text-amber-700' : 'text-blue-800'}`}>
                        {item.category}
                      </span>
                      <h3 className="mt-0.5 break-words text-sm font-bold text-[#10214B]">
                        {item.name}
                      </h3>
                    </div>
                    <StatusBadge status={item.status} />
                  </div>

                  {item.isUnplanned ? (
                    <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
                      <div className="rounded-xl bg-white/80 p-2.5 border border-amber-200/70">
                        <span className="block text-slate-500">Total Keluar</span>
                        <span className="font-bold text-amber-700">{formatIDR(item.paid)}</span>
                      </div>
                      <div className="rounded-xl bg-white/80 p-2.5 border border-amber-200/70">
                        <span className="block text-slate-500">Frekuensi</span>
                        <span className="font-semibold text-[#10214B]">{item.payments.length} transaksi</span>
                      </div>
                    </div>
                  ) : (
                    <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
                      <div className="rounded-xl bg-white/80 p-2.5 border border-white/80">
                        <span className="block text-slate-500">Target</span>
                        <span className="font-semibold text-[#10214B]">{formatIDR(item.target)}</span>
                      </div>
                      <div className="rounded-xl bg-white/80 p-2.5 border border-white/80">
                        <span className="block text-slate-500">Terbayar</span>
                        <span className="font-semibold text-emerald-600">{formatIDR(item.paid)}</span>
                        {item.overpaid > 0 && (
                          <span className="block text-[10px] font-semibold text-amber-700 mt-0.5">
                            +{formatIDR(item.overpaid)} dari target
                          </span>
                        )}
                      </div>
                      <div className="rounded-xl bg-white/80 p-2.5 border border-white/80">
                        <span className="block text-slate-500">Sisa tagihan</span>
                        <span className="font-semibold text-rose-600">{formatIDR(item.remaining)}</span>
                      </div>
                      <div className="rounded-xl bg-white/80 p-2.5 border border-white/80">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-slate-500">Progres</span>
                          <span className="font-semibold text-slate-700">{item.pct}%</span>
                        </div>
                        <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-slate-200/80">
                          <div
                            className={`h-full rounded-full ${item.pct >= 100 ? 'bg-emerald-500' : 'bg-[#10214B]'}`}
                            style={{ width: `${item.pct}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Baris Aksi Mobile Ringkas */}
                  <div className="mt-3 flex items-center justify-between gap-2 border-t border-white/70 pt-3">
                    <button
                      type="button"
                      onClick={() => setPayModal({ open: true, itemId: item.id, editPayment: null, forceType: null })}
                      title="Tambah Pembayaran"
                      aria-label={`Tambah pembayaran ${item.name}`}
                      className={`min-h-10 inline-flex items-center justify-center gap-1.5 px-3.5 rounded-xl text-xs font-semibold transition ${
                        item.isUnplanned
                          ? 'bg-amber-200 text-amber-950 hover:bg-amber-300'
                          : 'bg-amber-100 text-[#10214B] hover:bg-amber-200'
                      }`}
                    >
                      <Plus className="w-4 h-4" />
                      <span>Bayar</span>
                    </button>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setExpandedRow(expandedRow === item.id ? null : item.id)}
                        title="Lihat Riwayat Pos"
                        aria-label={`Riwayat ${item.name}`}
                        className="min-h-10 min-w-10 inline-flex items-center justify-center rounded-xl text-slate-500 hover:bg-amber-100/70 transition"
                      >
                        {expandedRow === item.id ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                      </button>
                      <button
                        type="button"
                        onClick={() => setItemModal({ open: true, editItem: item })}
                        title="Edit Pos"
                        aria-label={`Edit ${item.name}`}
                        className="min-h-10 min-w-10 inline-flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 transition"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteItem(item.id, item.name)}
                        title="Hapus Pos"
                        aria-label={`Hapus ${item.name}`}
                        className="min-h-10 min-w-10 inline-flex items-center justify-center rounded-xl text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {expandedRow === item.id && (
                    <div className="mt-3 border-t border-white/70 pt-3">
                      <p className="mb-2 text-xs font-bold text-[#10214B]">
                        Riwayat Pembayaran ({item.payments.length})
                      </p>
                      {item.payments.length === 0 ? (
                        <p className="text-xs text-slate-400">Belum ada transaksi pembayaran pada pos ini.</p>
                      ) : (
                        <div className="space-y-2">
                          {item.payments.map((payment) => (
                            <div
                              key={payment.id}
                              className="flex items-center justify-between gap-2 rounded-xl border border-amber-200/70 bg-white/85 p-2.5 text-xs"
                            >
                              <div className="min-w-0">
                                <p className="font-medium text-slate-500">{formatDateID(payment.date)}</p>
                                <p className="font-bold text-emerald-600">{formatIDR(payment.amount)}</p>
                                {payment.note && <p className="break-words text-slate-400">{payment.note}</p>}
                              </div>
                              <div className="flex shrink-0 items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => setPayModal({ open: true, itemId: item.id, editPayment: payment, forceType: null })}
                                  aria-label="Edit pembayaran"
                                  className="min-h-10 min-w-10 inline-flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100"
                                >
                                  <Pencil className="w-4 h-4" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeletePayment(item.id, payment.id)}
                                  aria-label="Hapus pembayaran"
                                  className="min-h-10 min-w-10 inline-flex items-center justify-center rounded-lg text-rose-500 hover:bg-rose-50"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </article>
              ))}
            </div>
          </section>
        )}

        {/* HISTORY TAB */}
        {activeTab === 'history' && (
          <section className="glass-card rounded-2xl overflow-hidden">
            <div className="p-5 border-b border-white/60 flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-[#10214B]">Riwayat Semua Pembayaran</h2>
                <p className="text-xs text-slate-500">Diurutkan berdasarkan tanggal transaksi terbaru</p>
              </div>
              <button
                type="button"
                onClick={() => setPayModal({ open: true, itemId: enrichedItems[0]?.id || '', editPayment: null, forceType: null })}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-[#10214B] text-white hover:bg-blue-900 transition"
              >
                <Plus className="w-4 h-4 text-[#D4AF37]" />
                Input Pembayaran
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-white/50 border-b border-white/70 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    <th className="py-3.5 px-4">Tanggal</th>
                    <th className="py-3.5 px-4">Pos Alokasi</th>
                    <th className="py-3.5 px-4">Catatan</th>
                    <th className="py-3.5 px-4 text-right">Nominal</th>
                    <th className="py-3.5 px-4">Status Pos</th>
                    <th className="py-3.5 px-4 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/50 text-xs sm:text-sm">
                  {allPayments.map((p) => (
                    <tr key={p.id} className="hover:bg-white/40">
                      <td className="py-3.5 px-4 whitespace-nowrap font-medium text-slate-600">
                        <div className="flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-[#D4AF37]" />
                          {formatDateID(p.date)}
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className={`text-[11px] font-semibold uppercase ${p.isUnplanned ? 'text-amber-700' : 'text-blue-800'}`}>
                          {p.category}
                        </span>
                        <p className="font-semibold text-[#10214B]">{p.itemName}</p>
                      </td>
                      <td className="py-3.5 px-4 text-slate-500">{p.note || '-'}</td>
                      <td className={`py-3.5 px-4 text-right font-bold ${p.isUnplanned ? 'text-amber-700' : 'text-emerald-600'}`}>
                        {formatIDR(p.amount)}
                      </td>
                      <td className="py-3.5 px-4">
                        <StatusBadge status={p.itemStatus} />
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => setPayModal({ open: true, itemId: p.itemId, editPayment: p, forceType: null })}
                            className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeletePayment(p.itemId, p.id)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </main>

      {/* PAYMENT MODAL */}
      {payModal.open && (
        <PaymentModal
          items={enrichedItems}
          unplannedSuggestions={unplannedSuggestions}
          initialItemId={payModal.itemId}
          editPayment={payModal.editPayment}
          forceType={payModal.forceType}
          onClose={() => setPayModal({ open: false, itemId: '', editPayment: null, forceType: null })}
          onSave={handleSavePayment}
        />
      )}

      {/* ITEM MODAL */}
      {itemModal.open && (
        <AllocationItemModal
          editItem={itemModal.editItem}
          onClose={() => setItemModal({ open: false, editItem: null })}
          onSave={handleSaveItem}
        />
      )}

      {/* ROOM SYNC MODAL */}
      {roomModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-amber-200/70">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-base font-bold text-[#10214B]">Kode Ruang Cloud</h3>
              <button type="button" onClick={() => setRoomModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-slate-500 mb-4">
              Gunakan kode ruang yang sama di semua perangkat atau browser agar data yang disimpan langsung sinkron otomatis.
            </p>
            <input
              type="text"
              value={roomInput}
              onChange={(e) => setRoomInput(e.target.value)}
              placeholder="Contoh: keluarga-open"
              className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-amber-200 bg-[#FAF7F0] mb-4"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setRoomModalOpen(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => {
                  const clean = roomInput.trim().toLowerCase().replace(/[^a-z0-9-_]/g, '');
                  if (clean) {
                    setRoomId(clean);
                    setRoomModalOpen(false);
                    showToast(`Beralih ke ruang: ${clean}`);
                  }
                }}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-[#10214B] text-white hover:bg-blue-900"
              >
                Terapkan Ruang
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CONFIRMATION MODAL */}
      {confirmModal.open && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-amber-200/70">
            <h3 className="text-base font-bold text-[#10214B]">{confirmModal.title}</h3>
            <p className="text-sm text-slate-600 mt-2">{confirmModal.message}</p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmModal({ open: false })}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={confirmModal.onConfirm}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-rose-600 text-white hover:bg-rose-700"
              >
                Ya, Lanjutkan
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function PaymentModal({ items, unplannedSuggestions, initialItemId, editPayment, forceType, onClose, onSave }) {
  const initialItem = items.find((i) => i.id === initialItemId);
  const defaultMode = forceType || (initialItem?.isUnplanned ? 'unplanned' : 'planned');

  const [mode, setMode] = useState(defaultMode);
  const [itemId, setItemId] = useState(
    initialItem && !initialItem.isUnplanned
      ? initialItem.id
      : items.find((i) => !i.isUnplanned)?.id || ''
  );
  const [unplannedName, setUnplannedName] = useState(initialItem?.isUnplanned ? initialItem.name : '');
  const [unplannedCategory, setUnplannedCategory] = useState(
    initialItem?.isUnplanned ? initialItem.category : 'Biaya Tak Terduga'
  );
  const [amount, setAmount] = useState(editPayment ? String(editPayment.amount) : '');
  const [date, setDate] = useState(editPayment?.date || new Date().toISOString().slice(0, 10));
  const [note, setNote] = useState(editPayment?.note || '');
  const [error, setError] = useState('');

  const plannedItems = items.filter((i) => !i.isUnplanned);
  const selectedItem = plannedItems.find((i) => i.id === itemId);

  const handleSubmit = (e) => {
    e.preventDefault();
    const num = Number(amount);
    if (!editPayment && mode === 'unplanned') {
      if (!unplannedName.trim()) return setError('Nama biaya tak terduga wajib diisi.');
    } else if (!itemId) {
      return setError('Pilih pos tagihan terlebih dahulu.');
    }
    if (!num || num <= 0) return setError('Nominal pembayaran harus lebih dari Rp 0.');
    if (!date) return setError('Tanggal pembayaran wajib diisi.');

    onSave({
      mode,
      itemId,
      unplannedName,
      unplannedCategory,
      paymentData: { amount: num, date, note: note.trim() },
      editPaymentId: editPayment?.id || null,
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-amber-200/70">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-[#10214B]" />
            <h3 className="text-base font-bold text-[#10214B]">
              {editPayment ? 'Edit Pembayaran' : 'Catat Pembayaran Baru'}
            </h3>
          </div>
          <button type="button" onClick={onClose} className="text-slate-400 hover:text-slate-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {!editPayment && (
            <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-100 text-xs">
              <button
                type="button"
                onClick={() => {
                  setMode('planned');
                  setError('');
                }}
                className={`py-2 px-3 rounded-lg font-semibold transition ${
                  mode === 'planned' ? 'bg-white text-[#10214B] shadow-sm' : 'text-slate-600'
                }`}
              >
                Pos Terencana
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('unplanned');
                  setError('');
                }}
                className={`py-2 px-3 rounded-lg font-semibold flex items-center justify-center gap-1 transition ${
                  mode === 'unplanned' ? 'bg-amber-600 text-white shadow-sm' : 'text-amber-800'
                }`}
              >
                <Flame className="w-3.5 h-3.5" />
                Biaya Tak Terduga
              </button>
            </div>
          )}

          {editPayment ? (
            <div className="px-3 py-2.5 rounded-xl bg-[#FAF7F0] border border-amber-200 text-xs">
              <span className="text-slate-400 block">Pos Terkait</span>
              <span className="font-bold text-[#10214B]">
                {initialItem?.category} — {initialItem?.name}
              </span>
            </div>
          ) : mode === 'planned' ? (
            <>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Pos Alokasi / Tagihan</label>
                <select
                  value={itemId}
                  onChange={(e) => setItemId(e.target.value)}
                  className="w-full px-3 py-2.5 text-sm rounded-xl border border-amber-200 bg-[#FAF7F0] focus:outline-none focus:ring-2 focus:ring-[#10214B]"
                >
                  {plannedItems.map((i) => (
                    <option key={i.id} value={i.id}>
                      {i.category} — {i.name} (Sisa: {formatIDR(i.remaining)})
                    </option>
                  ))}
                </select>
              </div>

              {selectedItem && selectedItem.remaining > 0 && (
                <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-amber-50 border border-amber-200 text-xs">
                  <span className="text-slate-700">
                    Sisa tagihan pos ini: <strong>{formatIDR(selectedItem.remaining)}</strong>
                  </span>
                  <button
                    type="button"
                    onClick={() => setAmount(String(selectedItem.remaining))}
                    className="font-bold text-[#10214B] hover:underline"
                  >
                    Bayar Penuh Sisa
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="space-y-3 p-3.5 rounded-xl bg-amber-50/80 border border-amber-200">
              <div>
                <label className="block text-xs font-semibold text-amber-950 mb-1">Nama Biaya Tak Terduga</label>
                <input
                  type="text"
                  list="unplanned-suggestions"
                  placeholder="Contoh: Servis AC, Obat Anak, Kondangan..."
                  value={unplannedName}
                  onChange={(e) => setUnplannedName(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-amber-300 bg-white focus:outline-none focus:ring-2 focus:ring-amber-400"
                />
                <datalist id="unplanned-suggestions">
                  {unplannedSuggestions.map((u) => (
                    <option key={u.id} value={u.name} />
                  ))}
                </datalist>
                <p className="mt-1 text-[11px] text-amber-900/80">
                  Dicatat di luar target budget rutin agar progres pelunasan pos tetap akurat.
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-amber-950 mb-1">Kategori</label>
                <input
                  type="text"
                  placeholder="Biaya Tak Terduga"
                  value={unplannedCategory}
                  onChange={(e) => setUnplannedCategory(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-amber-300 bg-white focus:outline-none focus:ring-2 focus:ring-amber-400"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Nominal Pembayaran (Rp)</label>
            <input
              type="number"
              min="1"
              step="any"
              placeholder="Contoh: 150000"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full px-3 py-2.5 text-sm rounded-xl border border-amber-200 bg-[#FAF7F0] focus:outline-none focus:ring-2 focus:ring-[#10214B]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Tanggal Pembayaran</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-3 py-2.5 text-sm rounded-xl border border-amber-200 bg-[#FAF7F0] focus:outline-none focus:ring-2 focus:ring-[#10214B]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Catatan (Opsional)</label>
            <input
              type="text"
              placeholder="Contoh: Transfer m-banking / Top up"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full px-3 py-2.5 text-sm rounded-xl border border-amber-200 bg-[#FAF7F0] focus:outline-none focus:ring-2 focus:ring-[#10214B]"
            />
          </div>

          {error && <p className="text-xs text-rose-600 font-medium">{error}</p>}

          <div className="pt-2 flex justify-end gap-2">
            <button type="button" onClick={onClose} className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100">
              Batal
            </button>
            <button
              type="submit"
              className={`px-5 py-2 rounded-xl text-xs font-bold transition ${
                mode === 'unplanned' && !editPayment
                  ? 'bg-amber-600 text-white hover:bg-amber-700'
                  : 'bg-[#10214B] text-white hover:bg-blue-900'
              }`}
            >
              Simpan Pembayaran
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function AllocationItemModal({ editItem, onClose, onSave }) {
  const [type, setType] = useState(editItem?.type === 'unplanned' ? 'unplanned' : 'planned');
  const [category, setCategory] = useState(editItem?.category || '');
  const [name, setName] = useState(editItem?.name || '');
  const [target, setTarget] = useState(editItem && editItem.target > 0 ? String(editItem.target) : '');
  const [notes, setNotes] = useState(editItem?.notes || '');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!category.trim() || !name.trim()) return setError('Kategori dan nama pos wajib diisi.');
    if (type === 'planned' && (!Number(target) || Number(target) <= 0)) {
      return setError('Target anggaran harus lebih dari Rp 0.');
    }
    onSave(
      {
        type,
        category,
        name,
        target: type === 'unplanned' ? 0 : Number(target),
        notes,
      },
      editItem?.id || null
    );
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-amber-200/70">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Receipt className="w-5 h-5 text-[#10214B]" />
            <h3 className="text-base font-bold text-[#10214B]">
              {editItem ? 'Edit Pos Alokasi' : 'Tambah Pos Alokasi Baru'}
            </h3>
          </div>
          <button type="button" onClick={onClose} className="text-slate-400 hover:text-slate-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Tipe Pos</label>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <button
                type="button"
                onClick={() => setType('planned')}
                className={`py-2 px-3 rounded-xl font-semibold border transition ${
                  type === 'planned'
                    ? 'bg-blue-50 border-[#10214B] text-[#10214B]'
                    : 'border-slate-200 text-slate-600'
                }`}
              >
                Pos Budget Rutin
              </button>
              <button
                type="button"
                onClick={() => {
                  setType('unplanned');
                  if (!category) setCategory('Biaya Tak Terduga');
                }}
                className={`py-2 px-3 rounded-xl font-semibold border transition ${
                  type === 'unplanned'
                    ? 'bg-amber-50 border-amber-400 text-amber-800'
                    : 'border-slate-200 text-slate-600'
                }`}
              >
                Biaya Tak Terduga
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Kategori Pos</label>
            <input
              type="text"
              placeholder={type === 'unplanned' ? 'Contoh: Biaya Tak Terduga / Medis' : 'Contoh: Listrik / Wi-Fi / Cicilan'}
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3 py-2.5 text-sm rounded-xl border border-amber-200 bg-[#FAF7F0] focus:outline-none focus:ring-2 focus:ring-[#10214B]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Nama Pos / Tagihan</label>
            <input
              type="text"
              placeholder={type === 'unplanned' ? 'Contoh: Servis AC Bocor' : 'Contoh: Wi-Fi Rumah Bulanan'}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2.5 text-sm rounded-xl border border-amber-200 bg-[#FAF7F0] focus:outline-none focus:ring-2 focus:ring-[#10214B]"
            />
          </div>

          {type === 'planned' && (
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Target Anggaran (Rp)</label>
              <input
                type="number"
                min="1"
                placeholder="Contoh: 350000"
                value={target}
                onChange={(e) => setTarget(e.target.value)}
                className="w-full px-3 py-2.5 text-sm rounded-xl border border-amber-200 bg-[#FAF7F0] focus:outline-none focus:ring-2 focus:ring-[#10214B]"
              />
            </div>
          )}

          {error && <p className="text-xs text-rose-600 font-medium">{error}</p>}

          <div className="pt-2 flex justify-end gap-2">
            <button type="button" onClick={onClose} className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100">
              Batal
            </button>
            <button type="submit" className="px-5 py-2 rounded-xl text-xs font-semibold bg-[#10214B] text-white hover:bg-blue-900">
              Simpan Pos
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}