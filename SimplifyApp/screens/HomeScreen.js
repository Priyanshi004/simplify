import React, { useState, useCallback } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    ActivityIndicator,
    RefreshControl,
    ScrollView,
    Platform,
    Dimensions
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { METALS } from '../constants/metals';
import { fetchMetalPrice } from '../services/metalService';

const { width } = Dimensions.get('window');
const isWeb = Platform.OS === 'web';

// ── Design tokens ────────────────────────────────────────────────────────────
const C = {
    bg: '#07071a',
    surface: '#0f0f2a',
    card: '#161630',
    border: '#1e1e42',
    text: '#f0f0ff',
    muted: '#8888bb',
    dim: '#44446a',
    success: '#22c55e',
    danger: '#f43f5e',
    accent: '#7c3aed',
    gold: '#f59e0b',
};

function shadow(color = '#000', opacity = 0.5, radius = 12, offset = 4) {
    if (isWeb) {
        return { boxShadow: `0 ${offset}px ${radius}px ${color}${Math.round(opacity * 255).toString(16).padStart(2, '0')}` };
    }
    return { shadowColor: color, shadowOpacity: opacity, shadowRadius: radius, shadowOffset: { width: 0, height: offset }, elevation: radius };
}

const GradientText = ({ text, style }) => {
    if (isWeb) {
        return (
            <Text
                style={[
                    style,
                    {
                        backgroundImage: 'linear-gradient(135deg, #f59e0b 0%, #f97316 40%, #7c3aed 70%, #a855f7 100%)',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent',
                        backgroundClip: 'text',
                        color: 'transparent'
                    }
                ]}
            >
                {text}
            </Text>
        );
    }
    return <Text style={[style, { color: C.gold }]}>{text}</Text>;
};

// ── MetalTile ────────────────────────────────────────────────────────────────
function MetalTile({ metal, onPress }) {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const load = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const result = await fetchMetalPrice(metal.id);
            setData(result);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, [metal.id]);

    useFocusEffect(
        useCallback(() => {
            load();
            const interval = setInterval(load, 60000);
            return () => clearInterval(interval);
        }, [load])
    );

    const formatPrice = (price) => {
        if (price == null) return '—';
        const displayPrice = metal.id === 'XCU' ? price * 100 : price;
        return `₹${displayPrice.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    };

    const formatTime = (iso) => {
        if (!iso) return '';
        return new Date(iso).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
    };

    const changePct = data ? parseFloat(data.changePct || 0) : 0;
    const isUp = changePct >= 0;
    const glowColor = metal.color + '22'; // slight glow

    return (
        <TouchableOpacity
            style={[styles.tile, { borderColor: metal.color + '44' }, shadow(metal.color, 0.15, 16, 4)]}
            onPress={() => onPress(metal, data)}
            activeOpacity={0.8}
            disabled={loading || !!error}
        >
            <View style={[styles.tileTopBar, { backgroundColor: metal.color }]} />

            {loading ? (
                <View style={styles.tileCenter}>
                    <ActivityIndicator size="small" color={metal.color} />
                    <Text style={[styles.tileLoadText, { color: metal.color }]}>Loading…</Text>
                </View>
            ) : error ? (
                <View style={styles.tileCenter}>
                    <Text style={styles.errorEmoji}>⚠</Text>
                    <Text style={styles.tileErrorText}>{error}</Text>
                    <TouchableOpacity onPress={load} style={[styles.retryPill, { borderColor: metal.color }]}>
                        <Text style={[styles.retryPillText, { color: metal.color }]}>Retry</Text>
                    </TouchableOpacity>
                </View>
            ) : (
                <>
                    <View style={styles.tileIconRow}>
                        <View style={[styles.iconBubble, { backgroundColor: glowColor }]}>
                            <Text style={[styles.iconText, { color: metal.color }]}>{metal.icon}</Text>
                        </View>
                        <View>
                            <Text style={[styles.tileLabel, { color: metal.color }]}>{metal.label}</Text>
                            <Text style={styles.tileSublabel}>{metal.sublabel}</Text>
                        </View>
                    </View>
                    <Text style={styles.tilePrice}>{formatPrice(data?.pricePerGramINR)}</Text>
                    <Text style={styles.tileUnit}>{metal.unit}</Text>
                    <View style={styles.tileFooter}>
                        <View style={[styles.changePill, { backgroundColor: isUp ? '#166534' : '#9f1239' }]}>
                            <Text style={[styles.changePillText, { color: isUp ? C.success : C.danger }]}>
                                {isUp ? '▲' : '▼'} {Math.abs(changePct).toFixed(2)}%
                            </Text>
                        </View>
                        <Text style={styles.tileTime}>{formatTime(data?.timestamp)}</Text>
                    </View>
                </>
            )}
        </TouchableOpacity>
    );
}

// ── HomeScreen ────────────────────────────────────────────────────────────────
export default function HomeScreen({ navigation }) {
    const [refreshKey, setRefreshKey] = useState(0);
    const [refreshing, setRefreshing] = useState(false);

    const handleRefresh = () => {
        setRefreshing(true);
        setRefreshKey(k => k + 1);
        setTimeout(() => setRefreshing(false), 1500);
    };

    const handlePress = (metal, data) => {
        navigation.navigate('Detail', { metal, initialData: data });
    };

    const today = new Date().toLocaleDateString('en-IN', {
        weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
    });

    return (
        <View style={styles.container}>
            {/* Background Orbs */}
            {isWeb && (
                <View style={styles.orbsContainer}>
                    <View style={[styles.orb, styles.orb1]} />
                    <View style={[styles.orb, styles.orb2]} />
                </View>
            )}

            {/* Custom Nav Header */}
            <View style={styles.nav}>
                <TouchableOpacity onPress={() => navigation.replace('Landing')} style={styles.logoContainer} activeOpacity={0.8}>
                    <LinearGradient colors={[C.gold, C.accent]} style={styles.logoIcon}>
                        <Text style={styles.logoEmoji}>←</Text>
                    </LinearGradient>
                    <Text style={styles.logoText}>Simplify<Text style={{ color: C.gold }}>Money</Text></Text>
                </TouchableOpacity>

                <LinearGradient colors={['#166534', '#064e3b']} style={styles.liveDot} start={{x:0, y:0}} end={{x:1, y:1}}>
                    <View style={styles.livePulse} />
                    <Text style={styles.liveLabel}>LIVE API</Text>
                </LinearGradient>
            </View>

            <ScrollView
                style={styles.scrollFlex}
                contentContainerStyle={styles.content}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={C.accent} colors={[C.accent]} />
                }
            >
                {/* Hero section */}
                <View style={styles.hero}>
                    <Text style={styles.heroTitle}><GradientText text="Live Metal Prices" style={styles.heroTitle} /></Text>
                    <Text style={styles.heroDate}>{today}</Text>
                </View>

                {/* Grid */}
                <View style={styles.gridWrapper}>
                    <View style={styles.grid}>
                        {METALS.map(metal => (
                            <MetalTile
                                key={`${metal.id}-${refreshKey}`}
                                metal={metal}
                                onPress={handlePress}
                            />
                        ))}
                    </View>
                </View>

                <Text style={styles.footerText}>
                    Prices in INR · Refreshes every 60s · Tap any card for details
                </Text>
            </ScrollView>
        </View>
    );
}

// ── Styles ────────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: C.bg },
    scrollFlex: { flex: 1 },
    content: { paddingBottom: 48, maxWidth: 1200, alignSelf: 'center', width: '100%' },

    orbsContainer: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, overflow: 'hidden', zIndex: -1 },
    orb: { position: 'absolute', borderRadius: 9999, opacity: 0.08, ...(isWeb ? { filter: 'blur(80px)' } : {}) },
    orb1: { width: 500, height: 500, backgroundColor: C.accent, top: -100, left: -150 },
    orb2: { width: 400, height: 400, backgroundColor: C.gold, bottom: -100, right: -100 },

    nav: {
        flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
        paddingVertical: 16, paddingHorizontal: 24,
        backgroundColor: 'rgba(7,7,26,0.85)',
        borderBottomWidth: 1, borderBottomColor: C.border,
        ...(isWeb ? { backdropFilter: 'blur(20px)' } : {})
    },
    logoContainer: { flexDirection: 'row', alignItems: 'center', gap: 10 },
    logoIcon: { width: 34, height: 34, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
    logoEmoji: { fontSize: 16, color: '#fff', fontWeight: 'bold' },
    logoText: { fontSize: 20, fontWeight: '800', color: C.text, letterSpacing: -0.5 },
    
    liveDot: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, gap: 6, borderWidth: 1, borderColor: '#22c55e44' },
    livePulse: { width: 6, height: 6, borderRadius: 3, backgroundColor: C.success },
    liveLabel: { fontSize: 10, fontWeight: '800', color: C.success, letterSpacing: 1 },

    hero: { paddingHorizontal: 24, paddingTop: 40, paddingBottom: 24 },
    heroTitle: { fontSize: width > 768 ? 40 : 28, fontWeight: '900', letterSpacing: -0.5 },
    heroDate: { fontSize: 14, color: C.muted, marginTop: 4 },

    gridWrapper: { paddingHorizontal: 16 },
    grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 16 },

    tile: { width: width > 768 ? '31%' : '47%', backgroundColor: 'rgba(22, 22, 48, 0.8)', borderRadius: 20, borderWidth: 1, overflow: 'hidden', minHeight: 160 },
    tileTopBar: { height: 4, width: '100%' },
    tileCenter: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 16, gap: 6, minHeight: 140 },
    tileLoadText: { fontSize: 11, marginTop: 4 },
    errorEmoji: { fontSize: 22 },
    tileErrorText: { fontSize: 10, color: C.danger, textAlign: 'center' },
    retryPill: { marginTop: 4, paddingHorizontal: 14, paddingVertical: 4, borderRadius: 20, borderWidth: 1 },
    retryPillText: { fontSize: 11, fontWeight: '600' },

    tileIconRow: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 18, paddingBottom: 10 },
    iconBubble: { width: 38, height: 38, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
    iconText: { fontSize: 18 },
    tileLabel: { fontSize: 16, fontWeight: '800' },
    tileSublabel: { fontSize: 10, color: C.muted, marginTop: 1 },

    tilePrice: { fontSize: 24, fontWeight: '900', color: C.text, paddingHorizontal: 18, letterSpacing: -0.5 },
    tileUnit: { fontSize: 10, color: C.muted, paddingHorizontal: 18, marginTop: 2, marginBottom: 16 },

    tileFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 18, paddingBottom: 18 },
    changePill: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 20 },
    changePillText: { fontSize: 10, fontWeight: '700' },
    tileTime: { fontSize: 9, color: C.dim },

    footerText: { marginTop: 40, marginBottom: 20, fontSize: 12, color: C.dim, textAlign: 'center', letterSpacing: 0.5 },
});