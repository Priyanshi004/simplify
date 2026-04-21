import React, { useState, useCallback } from 'react';
import {
    View,
    Text,
    ScrollView,
    StyleSheet,
    ActivityIndicator,
    TouchableOpacity,
    Dimensions,
    Platform,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import Svg, { Polyline, Polygon, Line, Text as SvgText, Circle, Defs, LinearGradient as SvgLinearGradient, Stop } from 'react-native-svg';
import { LinearGradient } from 'expo-linear-gradient';
import { fetchMetalPrice, fetchMetalHistory, deriveStats } from '../services/metalService';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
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

function shadow(color = '#000', opacity = 0.4, radius = 12, offset = 4) {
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

const CHART_W = Math.min(SCREEN_WIDTH - 48, 1152); // Max width to align with content
const CHART_H = 240;
const PAD = { top: 24, right: 16, bottom: 36, left: 52 };

// ── PriceChart ────────────────────────────────────────────────────────────────
function PriceChart({ history, color }) {
    if (!history || history.length < 2) return null;

    const prices = history.map(h => h.price);
    const minP = Math.min(...prices);
    const maxP = Math.max(...prices);
    const range = maxP - minP || 1;
    const innerW = CHART_W - PAD.left - PAD.right;
    const innerH = CHART_H - PAD.top - PAD.bottom;

    const toX = i => PAD.left + (i / (prices.length - 1)) * innerW;
    const toY = p => PAD.top + innerH - ((p - minP) / range) * innerH;

    const linePoints = prices.map((p, i) => `${toX(i)},${toY(p)}`).join(' ');
    const fillPoints = [
        `${toX(0)},${PAD.top + innerH}`,
        ...prices.map((p, i) => `${toX(i)},${toY(p)}`),
        `${toX(prices.length - 1)},${PAD.top + innerH}`,
    ].join(' ');

    const yTicks = [minP, (minP + maxP) / 2, maxP];
    const isPositive = prices[prices.length - 1] >= prices[0];
    const lineColor = isPositive ? '#22c55e' : '#f43f5e';

    return (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ width: '100%' }}>
            <Svg width={CHART_W} height={CHART_H}>
                <Defs>
                    <SvgLinearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                        <Stop offset="0" stopColor={lineColor} stopOpacity="0.4" />
                        <Stop offset="1" stopColor={lineColor} stopOpacity="0.0" />
                    </SvgLinearGradient>
                </Defs>

                {/* Grid lines */}
                {yTicks.map((tick, i) => (
                    <React.Fragment key={i}>
                        <Line
                            x1={PAD.left} y1={toY(tick)}
                            x2={CHART_W - PAD.right} y2={toY(tick)}
                            stroke="#2a2a4a" strokeWidth="1"
                            strokeDasharray="4,4"
                        />
                        <SvgText
                            x={PAD.left - 6} y={toY(tick) + 4}
                            fontSize="10" fill="#8888bb" textAnchor="end"
                        >
                            {tick >= 1000 ? `${(tick / 1000).toFixed(1)}k` : tick.toFixed(0)}
                        </SvgText>
                    </React.Fragment>
                ))}

                {/* Area */}
                <Polygon points={fillPoints} fill="url(#areaGrad)" />

                {/* Line */}
                <Polyline
                    points={linePoints}
                    fill="none"
                    stroke={lineColor}
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />

                {/* Dots */}
                {prices.map((p, i) => (
                    <React.Fragment key={i}>
                        <Circle cx={toX(i)} cy={toY(p)} r="5" fill={C.card} />
                        <Circle cx={toX(i)} cy={toY(p)} r="3" fill={lineColor} />
                    </React.Fragment>
                ))}

                {/* X labels */}
                {history.map((h, i) => {
                    if (i % Math.ceil(history.length / 4) !== 0 && i !== history.length - 1) return null;
                    return (
                        <SvgText
                            key={i} x={toX(i)} y={CHART_H - 8}
                            fontSize="10" fill="#8888bb" textAnchor="middle"
                        >
                            {h.label}
                        </SvgText>
                    );
                })}
            </Svg>
        </ScrollView>
    );
}

// ── StatCard ────────────────────────────────────────────────────────────────
function StatCard({ label, value, valueColor }) {
    return (
        <View style={styles.statCard}>
            <Text style={styles.statLabel}>{label}</Text>
            <Text style={[styles.statValue, valueColor ? { color: valueColor } : null]}>
                {value ?? '—'}
            </Text>
        </View>
    );
}

// ── DetailScreen ──────────────────────────────────────────────────────────────
export default function DetailScreen({ route }) {
    const { metal, initialData } = route.params;

    const [price, setPrice] = useState(initialData?.pricePerGramINR ?? null);
    const [timestamp, setTimestamp] = useState(initialData?.timestamp ?? null);
    const [history, setHistory] = useState(null);
    const [stats, setStats] = useState(null);
    const [loadingPrice, setLoadingPrice] = useState(!initialData);
    const [loadingHistory, setLoadingHistory] = useState(true);
    const [priceError, setPriceError] = useState(null);
    const [historyError, setHistoryError] = useState(null);

    const loadPrice = useCallback(async () => {
        setLoadingPrice(true);
        setPriceError(null);
        try {
            const result = await fetchMetalPrice(metal.id);
            setPrice(result.pricePerGramINR);
            setTimestamp(result.timestamp);
        } catch (err) {
            setPriceError(err.message);
        } finally {
            setLoadingPrice(false);
        }
    }, [metal.id]);

    const loadHistory = useCallback(async () => {
        setLoadingHistory(true);
        setHistoryError(null);
        try {
            const hist = await fetchMetalHistory(metal.id, price);
            setHistory(hist);
            const s = deriveStats(price, hist);
            setStats(s);
        } catch (err) {
            setHistoryError(err.message);
        } finally {
            setLoadingHistory(false);
        }
    }, [metal.id, price]);

    useFocusEffect(
        useCallback(() => {
            if (!initialData) loadPrice();
            loadHistory();
            const interval = setInterval(loadPrice, 60000);
            return () => clearInterval(interval);
        }, [loadPrice, loadHistory, initialData])
    );

    const formatINR = (val) => {
        if (val == null) return '—';
        const display = metal.id === 'XCU' ? val * 100 : val;
        return `₹${display.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    };

    const formatTimestamp = (iso) => {
        if (!iso) return '—';
        return new Date(iso).toLocaleString('en-IN', {
            weekday: 'short', day: 'numeric', month: 'short',
            hour: '2-digit', minute: '2-digit',
        });
    };

    const changePct = stats?.changePct ? parseFloat(stats.changePct) : 0;
    const isUp = changePct >= 0;

    return (
        <View style={styles.container}>
            {/* Background Orbs */}
            {isWeb && (
                <View style={styles.orbsContainer}>
                    <View style={[styles.orb, styles.orb1, { backgroundColor: metal.color }]} />
                    <View style={[styles.orb, styles.orb2]} />
                </View>
            )}

            <ScrollView style={styles.scrollFlex} contentContainerStyle={styles.content}>
                
                {/* ── Price Hero Card ─────────────────────────────────── */}
                <View style={[styles.heroCard, shadow(metal.color, 0.2, 20, 6)]}>
                    <View style={[styles.heroAccentBar, { backgroundColor: metal.color }]} />

                    <View style={styles.heroInner}>
                        <View style={styles.heroTop}>
                            <View style={[styles.heroBubble, { backgroundColor: metal.color + '22' }]}>
                                <Text style={[styles.heroIcon, { color: metal.color }]}>{metal.icon}</Text>
                            </View>
                            <View>
                                <Text style={[styles.heroMetalName, { color: metal.color }]}>{metal.label}</Text>
                                <Text style={styles.heroMeta}>{metal.sublabel} · {metal.unit}</Text>
                            </View>
                        </View>

                        {loadingPrice ? (
                            <View style={styles.priceLoading}>
                                <ActivityIndicator size="large" color={metal.color} />
                                <Text style={[styles.loadingText, { color: metal.color }]}>Fetching live price…</Text>
                            </View>
                        ) : priceError ? (
                            <View style={styles.priceLoading}>
                                <Text style={styles.errText}>⚠ {priceError}</Text>
                                <TouchableOpacity onPress={loadPrice} style={[styles.retryBtn, { borderColor: metal.color }]}>
                                    <Text style={[styles.retryText, { color: metal.color }]}>Retry</Text>
                                </TouchableOpacity>
                            </View>
                        ) : (
                            <>
                                <GradientText text={formatINR(price)} style={styles.bigPrice} />
                                {stats && (
                                    <View style={styles.changeRow}>
                                        <View style={[styles.changePill, { backgroundColor: isUp ? '#166534' : '#9f1239' }]}>
                                            <Text style={[styles.changePillText, { color: isUp ? C.success : C.danger }]}>
                                                {isUp ? '▲' : '▼'} {Math.abs(changePct).toFixed(2)}%
                                            </Text>
                                        </View>
                                        <Text style={styles.changeAbs}>
                                            {isUp ? '+' : ''}{formatINR(stats.change)} today
                                        </Text>
                                    </View>
                                )}
                                <Text style={styles.timestamp}>{formatTimestamp(timestamp)}</Text>
                            </>
                        )}
                    </View>
                </View>

                {/* ── 7-Day Chart ─────────────────────────────────────── */}
                <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <Text style={styles.sectionTitle}>7-Day Price Trend</Text>
                        {history && (
                            <Text style={[
                                styles.trendBadge,
                                { color: history[history.length - 1]?.price >= history[0]?.price ? C.success : C.danger }
                            ]}>
                                {history[history.length - 1]?.price >= history[0]?.price ? '↑ Uptrend' : '↓ Downtrend'}
                            </Text>
                        )}
                    </View>

                    <View style={[styles.chartCard, shadow('#000', 0.4, 16, 4)]}>
                        {loadingHistory ? (
                            <View style={styles.chartCenter}>
                                <ActivityIndicator color={metal.color} />
                                <Text style={styles.loadingText}>Loading chart…</Text>
                            </View>
                        ) : historyError ? (
                            <View style={styles.chartCenter}>
                                <Text style={styles.errText}>⚠ {historyError}</Text>
                            </View>
                        ) : (
                            <PriceChart history={history} color={metal.color} />
                        )}
                    </View>
                </View>

                {/* ── Stats Grid ──────────────────────────────────────── */}
                {stats && (
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Today's Statistics</Text>
                        <View style={styles.statsGrid}>
                            <StatCard label="Prev. Close" value={formatINR(stats.prevClose)} />
                            <StatCard label="Open" value={formatINR(stats.open)} />
                            <StatCard label="Day High" value={formatINR(stats.high)} valueColor={C.success} />
                            <StatCard label="Day Low" value={formatINR(stats.low)} valueColor={C.danger} />
                            <StatCard
                                label="Change (₹)"
                                value={stats.change != null ? `${isUp ? '+' : ''}${formatINR(stats.change)}` : '—'}
                                valueColor={isUp ? C.success : C.danger}
                            />
                            <StatCard
                                label="Change (%)"
                                value={stats.changePct != null ? `${isUp ? '+' : ''}${stats.changePct}%` : '—'}
                                valueColor={isUp ? C.success : C.danger}
                            />
                        </View>
                    </View>
                )}

                {/* ── About ───────────────────────────────────────────── */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>About {metal.label}</Text>
                    <View style={[styles.aboutCard, { borderLeftColor: metal.color }]}>
                        <Text style={styles.aboutText}>{metal.description}</Text>
                    </View>
                </View>
            </ScrollView>
        </View>
    );
}

// ── Styles ────────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: C.bg },
    scrollFlex: { flex: 1 },
    content: { padding: 24, paddingBottom: 64, maxWidth: 1200, alignSelf: 'center', width: '100%' },

    orbsContainer: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, overflow: 'hidden', zIndex: -1 },
    orb: { position: 'absolute', borderRadius: 9999, opacity: 0.1, ...(isWeb ? { filter: 'blur(80px)' } : {}) },
    orb1: { width: 400, height: 400, backgroundColor: C.accent, top: -50, right: -150 },
    orb2: { width: 500, height: 500, backgroundColor: C.gold, bottom: -100, left: -200 },

    // Hero card
    heroCard: {
        backgroundColor: 'rgba(22, 22, 48, 0.85)',
        borderRadius: 24,
        borderWidth: 1,
        borderColor: C.border,
        overflow: 'hidden',
        marginBottom: 32,
    },
    heroAccentBar: { height: 6 },
    heroInner: { padding: 32 },
    heroTop: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 16,
        marginBottom: 24,
    },
    heroBubble: {
        width: 56,
        height: 56,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
    },
    heroIcon: { fontSize: 26 },
    heroMetalName: { fontSize: 24, fontWeight: '900', letterSpacing: -0.5 },
    heroMeta: { fontSize: 13, color: C.muted, marginTop: 4, fontWeight: '500' },

    priceLoading: { alignItems: 'center', paddingVertical: 32, gap: 12 },
    loadingText: { fontSize: 14, color: C.muted, marginTop: 4 },
    errText: { fontSize: 14, color: C.danger, textAlign: 'center' },
    retryBtn: {
        marginTop: 8,
        paddingHorizontal: 24,
        paddingVertical: 8,
        borderRadius: 20,
        borderWidth: 1,
    },
    retryText: { fontSize: 14, fontWeight: '700' },

    bigPrice: {
        fontSize: SCREEN_WIDTH > 768 ? 64 : 48,
        fontWeight: '900',
        letterSpacing: -1.5,
        marginBottom: 16,
    },
    changeRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        marginBottom: 10,
    },
    changePill: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 20,
    },
    changePillText: { fontSize: 13, fontWeight: '800' },
    changeAbs: { fontSize: 14, color: C.muted, fontWeight: '500' },
    timestamp: { fontSize: 12, color: C.dim, marginTop: 4 },

    // Sections
    section: { marginBottom: 32 },
    sectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 16,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '800',
        color: C.text,
        letterSpacing: -0.2,
    },
    trendBadge: { fontSize: 12, fontWeight: '700' },

    // Chart
    chartCard: {
        backgroundColor: 'rgba(22, 22, 48, 0.7)',
        borderRadius: 20,
        borderWidth: 1,
        borderColor: C.border,
        padding: 12,
        overflow: 'hidden',
    },
    chartCenter: {
        height: CHART_H,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 12,
    },

    // Stats
    statsGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 16,
    },
    statCard: {
        width: SCREEN_WIDTH > 768 ? '31%' : '47%',
        backgroundColor: 'rgba(22, 22, 48, 0.7)',
        borderRadius: 16,
        padding: 20,
        borderWidth: 1,
        borderColor: C.border,
    },
    statLabel: { fontSize: 11, color: C.muted, marginBottom: 8, letterSpacing: 0.5, textTransform: 'uppercase', fontWeight: '600' },
    statValue: { fontSize: 20, fontWeight: '800', color: C.text, letterSpacing: -0.5 },

    // About
    aboutCard: {
        backgroundColor: 'rgba(22, 22, 48, 0.7)',
        borderRadius: 16,
        padding: 24,
        borderWidth: 1,
        borderColor: C.border,
        borderLeftWidth: 5,
    },
    aboutText: { fontSize: 15, color: C.muted, lineHeight: 26 },
});