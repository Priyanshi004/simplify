import React, { useRef, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Dimensions, Platform } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { METALS } from '../constants/metals';

const { width } = Dimensions.get('window');

// Colors matching HTML design
const COLORS = {
    bg: '#07071a',
    surface: '#0f0f2a',
    card: '#161630',
    border: '#1e1e42',
    text: '#f0f0ff',
    muted: '#8888bb',
    gold: '#f59e0b',
    silver: '#94a3b8',
    platinum: '#a78bfa',
    copper: '#f97316',
    green: '#22c55e',
    red: '#f43f5e',
    accent: '#7c3aed',
};

const isWeb = Platform.OS === 'web';

// Inject CSS animation for the ticker on the web
if (isWeb) {
    const style = document.createElement('style');
    style.innerHTML = `
        @keyframes ticker-scroll {
            0% { transform: translateX(0); }
            100% { transform: translateX(-50%); }
        }
        .web-ticker-track {
            display: flex;
            flex-direction: row;
            width: max-content;
            animation: ticker-scroll 25s linear infinite;
        }
        .web-ticker-track:hover {
            animation-play-state: paused;
        }
    `;
    document.head.appendChild(style);
}

const FEATURES = [
    { icon: '📈', title: 'Live Price Feeds', desc: 'Spot prices updated every minute, converted to INR.', color: '#f59e0b' },
    { icon: '📊', title: '7-Day Chart', desc: 'Visualise a week of price movements with beautiful trend charts.', color: '#22c55e' },
    { icon: '⚡', title: 'Auto Refresh', desc: 'Each metal tile independently refreshes every 60 seconds.', color: '#7c3aed' },
    { icon: '🔔', title: 'Stats & Analytics', desc: 'View Prev Close, Open, High, Low, and Change %.', color: '#f43f5e' },
    { icon: '🌙', title: 'Dark Mode UI', desc: 'Premium interface built for prolonged sessions in any light.', color: '#0ea5e9' },
    { icon: '📱', title: 'Mobile First', desc: 'Built natively for smooth performance on your device.', color: '#f97316' },
];

const STEPS = [
    { num: '1', title: 'Open the App', desc: 'Launch the Simplify Money app on your phone or web browser. No login required.' },
    { num: '2', title: 'See Live Prices', desc: 'All 5 metals load automatically with live INR prices and percentage change.' },
    { num: '3', title: 'Tap for Details', desc: 'Tap any tile to view the 7-day chart and full statistics including highs and lows.' },
    { num: '4', title: 'Stay Updated', desc: 'Prices refresh every 60 seconds automatically. Pull to refresh for instant updates.' },
];

const PREVIEW_METALS = [
    { id: 'XAU', name: 'Gold', sub: '24 Karat', unit: 'per gram', icon: '●', color: '#f59e0b', price: '₹14,326.77', change: '+0.12%', up: true },
    { id: 'XAG', name: 'Silver', sub: 'Pure Silver', unit: 'per gram', icon: '◆', color: '#94a3b8', price: '₹236.57', change: '+0.08%', up: true },
    { id: 'XPT', name: 'Platinum', sub: 'Pure Platinum', unit: 'per gram', icon: '▲', color: '#a78bfa', price: '₹6,213.60', change: '-0.21%', up: false },
    { id: 'XPD', name: 'Palladium', sub: 'Pure Palladium', unit: 'per gram', icon: '■', color: '#818cf8', price: '₹4,659.41', change: '+0.44%', up: true },
    { id: 'XCU', name: 'Copper', sub: 'Pure Copper', unit: 'per 100g', icon: '◉', color: '#f97316', price: '₹41.74', change: '-0.09%', up: false },
];

export default function LandingScreen({ navigation }) {
    const scrollRef = useRef(null);
    const [sections, setSections] = useState({ features: 0, howItWorks: 0, contact: 0 });

    const scrollTo = (sectionKey) => {
        if (scrollRef.current && sections[sectionKey]) {
            scrollRef.current.scrollTo({ y: sections[sectionKey], animated: true });
        }
    };

    const handleMetalClick = (previewMetal) => {
        // Find the full metal object from constants to pass to DetailScreen
        const fullMetal = METALS.find(m => m.id === previewMetal.id);
        if (fullMetal) {
            navigation.navigate('Detail', { metal: fullMetal });
        }
    };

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
        return <Text style={[style, { color: COLORS.gold }]}>{text}</Text>;
    };

    const renderTickerTrack = () => (
        <>
            {[...PREVIEW_METALS, ...PREVIEW_METALS, ...PREVIEW_METALS, ...PREVIEW_METALS].map((m, i) => (
                <View key={i} style={styles.tickerItem}>
                    <Text style={styles.tickerName}>{m.name}</Text>
                    <Text style={styles.tickerPrice}>{m.price.split('.')[0]}</Text>
                    <Text style={[styles.tickerChange, { color: m.up ? COLORS.green : COLORS.red }]}>{m.change}</Text>
                </View>
            ))}
        </>
    );

    return (
        <View style={styles.container}>
            {/* Nav Header - Fixed at top */}
            <View style={styles.nav}>
                <View style={styles.logoContainer}>
                    <LinearGradient colors={[COLORS.gold, COLORS.accent]} style={styles.logoIcon}>
                        <Text style={styles.logoEmoji}>💰</Text>
                    </LinearGradient>
                    <Text style={styles.logoText}>Simplify<Text style={{ color: COLORS.gold }}>Money</Text></Text>
                </View>

                {width > 768 && (
                    <View style={styles.navLinks}>
                        <TouchableOpacity onPress={() => scrollTo('features')}><Text style={styles.navLink}>Features</Text></TouchableOpacity>
                        <TouchableOpacity onPress={() => navigation.replace('Home')}><Text style={styles.navLink}>Metals</Text></TouchableOpacity>
                        <TouchableOpacity onPress={() => scrollTo('howItWorks')}><Text style={styles.navLink}>How It Works</Text></TouchableOpacity>
                        <TouchableOpacity onPress={() => scrollTo('contact')}><Text style={styles.navLink}>Contact</Text></TouchableOpacity>
                    </View>
                )}

                {/* Blank view to balance layout since "Launch App" was removed */}
                {width > 768 ? <View style={{ width: 100 }} /> : null}
            </View>

            <ScrollView ref={scrollRef} style={{ flex: 1 }} contentContainerStyle={styles.content}>
                
                {/* Hero Section */}
                <View style={styles.hero}>
                    {isWeb && (
                        <>
                            <View style={[styles.orb, styles.orb1]} />
                            <View style={[styles.orb, styles.orb2]} />
                        </>
                    )}

                    <View style={styles.badge}>
                        <View style={styles.badgeDot} />
                        <Text style={styles.badgeText}>LIVE PRICES · REAL-TIME DATA</Text>
                    </View>

                    <Text style={styles.h1White}>
                        Track Precious Metals
                    </Text>
                    <GradientText text="Instantly in INR" style={styles.h1Gradient} />

                    <Text style={styles.heroSub}>
                        Real-time Gold, Silver, Platinum, Palladium & Copper prices converted to Indian Rupees. Built for traders, investors, and jewellers.
                    </Text>

                    <View style={styles.heroBtns}>
                        <TouchableOpacity onPress={() => navigation.replace('Home')} activeOpacity={0.8}>
                            <LinearGradient
                                colors={[COLORS.accent, '#a855f7']}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 1 }}
                                style={styles.primaryBtn}
                            >
                                <Text style={styles.primaryBtnText}>View Live Prices</Text>
                            </LinearGradient>
                        </TouchableOpacity>
                        
                        <TouchableOpacity onPress={() => scrollTo('features')} style={styles.secondaryBtn} activeOpacity={0.8}>
                            <Text style={styles.secondaryBtnText}>Explore Features</Text>
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Ticker */}
                <View style={styles.tickerWrap}>
                    {isWeb ? (
                        <View style={{ overflow: 'hidden', width: '100%' }}>
                            <div className="web-ticker-track">
                                {renderTickerTrack()}
                            </div>
                        </View>
                    ) : (
                        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tickerTrack}>
                            {renderTickerTrack()}
                        </ScrollView>
                    )}
                </View>

                {/* Stats Row */}
                <View style={styles.stats}>
                    <View style={styles.statItem}>
                        <GradientText text="5+" style={styles.statNum} />
                        <Text style={styles.statLabel}>Precious Metals Tracked</Text>
                    </View>
                    <View style={[styles.statItem, { borderLeftWidth: width > 768 ? 1 : 0, borderRightWidth: width > 768 ? 1 : 0, borderColor: COLORS.border }]}>
                        <GradientText text="Live" style={styles.statNum} />
                        <Text style={styles.statLabel}>Real-Time API Data</Text>
                    </View>
                    <View style={styles.statItem}>
                        <GradientText text="INR" style={styles.statNum} />
                        <Text style={styles.statLabel}>Indian Rupee Prices</Text>
                    </View>
                    <View style={[styles.statItem, { borderLeftWidth: width > 768 ? 1 : 0, borderColor: COLORS.border }]}>
                        <GradientText text="7-Day" style={styles.statNum} />
                        <Text style={styles.statLabel}>Price History Charts</Text>
                    </View>
                </View>

                {/* Features Section */}
                <View 
                    style={styles.section} 
                    onLayout={(e) => setSections(prev => ({ ...prev, features: e.nativeEvent.layout.y - 80 }))}
                >
                    <View style={styles.sectionTag}>
                        <Text style={styles.sectionTagText}>FEATURES</Text>
                    </View>
                    <Text style={styles.sectionTitle}>Everything You Need to{'\n'}Track the Markets</Text>
                    <Text style={styles.sectionSub}>A complete real-time metals tracking platform built for the Indian market.</Text>
                    
                    <View style={styles.featuresGrid}>
                        {FEATURES.map((feat, idx) => (
                            <View key={idx} style={styles.featureCard}>
                                <View style={[styles.featIconWrapper, { backgroundColor: `${feat.color}22` }]}>
                                    <Text style={styles.featIcon}>{feat.icon}</Text>
                                </View>
                                <Text style={styles.featTitle}>{feat.title}</Text>
                                <Text style={styles.featDesc}>{feat.desc}</Text>
                            </View>
                        ))}
                    </View>
                </View>

                {/* Metals Preview */}
                <View style={styles.metalsPreviewSection}>
                    <View style={styles.section}>
                        <View style={styles.sectionTag}>
                            <Text style={styles.sectionTagText}>LIVE PRICES</Text>
                        </View>
                        <Text style={styles.sectionTitle}>Precious Metals <GradientText text="at a Glance" style={styles.sectionTitleInline} /></Text>
                        <Text style={styles.sectionSub}>Tap any card below to see detailed live charts and statistics for that metal.</Text>

                        <View style={styles.previewGrid}>
                            {PREVIEW_METALS.map((m, idx) => (
                                <TouchableOpacity 
                                    key={idx} 
                                    style={[styles.previewCard, { borderColor: `${m.color}55` }]}
                                    activeOpacity={0.8}
                                    onPress={() => handleMetalClick(m)}
                                >
                                    <View style={[styles.previewTop, { backgroundColor: m.color }]} />
                                    <View style={styles.previewBody}>
                                        <View style={styles.previewHeader}>
                                            <View style={[styles.previewBubble, { backgroundColor: `${m.color}15` }]}>
                                                <Text style={[styles.previewIcon, { color: m.color }]}>{m.icon}</Text>
                                            </View>
                                            <View>
                                                <Text style={[styles.previewName, { color: m.color }]}>{m.name}</Text>
                                                <Text style={styles.previewSub}>{m.sub}</Text>
                                            </View>
                                        </View>
                                        <Text style={styles.previewPrice}>{m.price}</Text>
                                        <Text style={styles.previewUnit}>{m.unit}</Text>
                                        <View style={[styles.previewBadge, { backgroundColor: m.up ? '#166534' : '#9f1239' }]}>
                                            <Text style={[styles.previewBadgeText, { color: m.up ? '#22c55e' : '#f43f5e' }]}>
                                                {m.up ? '▲' : '▼'} {m.change}
                                            </Text>
                                        </View>
                                    </View>
                                </TouchableOpacity>
                            ))}
                        </View>
                    </View>
                </View>

                {/* How It Works */}
                <View 
                    style={styles.section}
                    onLayout={(e) => setSections(prev => ({ ...prev, howItWorks: e.nativeEvent.layout.y - 80 }))}
                >
                    <View style={styles.sectionTag}>
                        <Text style={styles.sectionTagText}>HOW IT WORKS</Text>
                    </View>
                    <Text style={styles.sectionTitle}>Up and Running{'\n'}<GradientText text="in Seconds" style={styles.sectionTitleInline} /></Text>
                    
                    <View style={styles.stepsGrid}>
                        {STEPS.map((step, idx) => (
                            <View key={idx} style={styles.step}>
                                <LinearGradient
                                    colors={[COLORS.accent, '#a855f7']}
                                    style={styles.stepNumWrapper}
                                    start={{ x: 0, y: 0 }}
                                    end={{ x: 1, y: 1 }}
                                >
                                    <Text style={styles.stepNum}>{step.num}</Text>
                                </LinearGradient>
                                <Text style={styles.stepTitle}>{step.title}</Text>
                                <Text style={styles.stepDesc}>{step.desc}</Text>
                            </View>
                        ))}
                    </View>
                </View>

                {/* CTA Footer */}
                <View 
                    style={styles.ctaSection}
                    onLayout={(e) => setSections(prev => ({ ...prev, contact: e.nativeEvent.layout.y - 80 }))}
                >
                    <View style={styles.ctaBox}>
                        <Text style={styles.ctaTitle}>Start Tracking{'\n'}<GradientText text="Metals Today" style={{ fontSize: width > 768 ? 44 : 28, fontWeight: '900', letterSpacing: -0.5 }} /></Text>
                        <Text style={styles.ctaText}>Real-time precious metal prices in Indian Rupees — always at your fingertips.</Text>
                        <TouchableOpacity onPress={() => navigation.replace('Home')} activeOpacity={0.8}>
                            <LinearGradient
                                colors={[COLORS.accent, '#a855f7']}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 1 }}
                                style={styles.primaryBtn}
                            >
                                <Text style={styles.primaryBtnText}>View Live Prices →</Text>
                            </LinearGradient>
                        </TouchableOpacity>
                    </View>
                </View>
                
                <View style={styles.footer}>
                    <Text style={styles.footerLogo}>💰 Simplify<Text style={{ color: COLORS.gold }}>Money</Text></Text>
                    <View style={styles.footerLinks}>
                        <TouchableOpacity onPress={() => scrollTo('features')}><Text style={styles.footerLink}>Features</Text></TouchableOpacity>
                        <TouchableOpacity onPress={() => navigation.replace('Home')}><Text style={styles.footerLink}>Live Prices</Text></TouchableOpacity>
                        <TouchableOpacity onPress={() => scrollTo('howItWorks')}><Text style={styles.footerLink}>How It Works</Text></TouchableOpacity>
                    </View>
                    <Text style={styles.footerText}>© 2026 SimplifyMoney. Built with React Native & Expo.</Text>
                </View>

            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: COLORS.bg },
    content: { paddingTop: 80, paddingBottom: 0 },
    nav: {
        position: 'absolute', top: 0, left: 0, right: 0, zIndex: 100,
        flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
        paddingVertical: 18, paddingHorizontal: width > 768 ? 48 : 20,
        backgroundColor: 'rgba(7,7,26,0.85)',
        borderBottomWidth: 1, borderBottomColor: COLORS.border,
        ...(isWeb ? { backdropFilter: 'blur(20px)' } : {})
    },
    logoContainer: { flexDirection: 'row', alignItems: 'center', gap: 10 },
    logoIcon: { width: 38, height: 38, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
    logoEmoji: { fontSize: 18 },
    logoText: { fontSize: 22, fontWeight: '800', color: COLORS.text, letterSpacing: -0.5 },
    navLinks: { flexDirection: 'row', gap: 32 },
    navLink: { color: COLORS.muted, fontSize: 14, fontWeight: '500' },
    
    hero: {
        paddingHorizontal: 24, paddingTop: 120, paddingBottom: 80,
        alignItems: 'center', position: 'relative', overflow: 'hidden',
    },
    orb: { position: 'absolute', borderRadius: 9999, opacity: 0.15, ...(isWeb ? { filter: 'blur(80px)' } : {}) },
    orb1: { width: 500, height: 500, backgroundColor: COLORS.accent, top: -100, left: -150 },
    orb2: { width: 400, height: 400, backgroundColor: COLORS.gold, bottom: -100, right: -100 },
    badge: {
        flexDirection: 'row', alignItems: 'center', backgroundColor: '#1a1a3a',
        paddingVertical: 8, paddingHorizontal: 18, borderRadius: 30,
        borderWidth: 1, borderColor: COLORS.border, marginBottom: 28, gap: 8,
    },
    badgeDot: { width: 7, height: 7, borderRadius: 3.5, backgroundColor: COLORS.green },
    badgeText: { color: COLORS.green, fontSize: 12, fontWeight: '600', letterSpacing: 0.5 },
    h1White: { fontSize: width > 768 ? 80 : 40, fontWeight: '900', color: COLORS.text, textAlign: 'center', lineHeight: width > 768 ? 84 : 44, letterSpacing: -2 },
    h1Gradient: { fontSize: width > 768 ? 80 : 40, fontWeight: '900', textAlign: 'center', lineHeight: width > 768 ? 84 : 44, letterSpacing: -2, marginBottom: 24 },
    heroSub: { fontSize: width > 768 ? 20 : 16, color: COLORS.muted, textAlign: 'center', lineHeight: 34, marginBottom: 40, maxWidth: 560 },
    heroBtns: { flexDirection: 'row', gap: 16, flexWrap: 'wrap', justifyContent: 'center' },
    primaryBtn: { paddingVertical: 16, paddingHorizontal: 36, borderRadius: 50, alignItems: 'center', shadowColor: COLORS.accent, shadowOpacity: 0.3, shadowRadius: 15, elevation: 8 },
    primaryBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
    secondaryBtn: { paddingVertical: 16, paddingHorizontal: 36, borderRadius: 50, alignItems: 'center', borderWidth: 1, borderColor: COLORS.border, backgroundColor: 'transparent' },
    secondaryBtnText: { color: COLORS.text, fontSize: 16, fontWeight: '600' },

    tickerWrap: { backgroundColor: COLORS.surface, borderTopWidth: 1, borderBottomWidth: 1, borderColor: COLORS.border, paddingVertical: 14, width: '100%' },
    tickerTrack: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20 },
    tickerItem: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 32, borderRightWidth: 1, borderRightColor: COLORS.border },
    tickerName: { color: COLORS.muted, fontSize: 13, fontWeight: '600' },
    tickerPrice: { color: COLORS.text, fontSize: 13, fontWeight: '600' },
    tickerChange: { fontSize: 13, fontWeight: '600' },

    stats: {
        flexDirection: width > 768 ? 'row' : 'column', borderBottomWidth: 1, borderColor: COLORS.border,
        paddingVertical: 64, paddingHorizontal: 24, backgroundColor: COLORS.bg, justifyContent: 'center', alignItems: 'center',
    },
    statItem: { alignItems: 'center', paddingHorizontal: 48, paddingVertical: width > 768 ? 0 : 20, borderBottomWidth: width > 768 ? 0 : 1, borderColor: COLORS.border },
    statNum: { fontSize: 48, fontWeight: '900', letterSpacing: -1 },
    statLabel: { fontSize: 13, color: COLORS.muted, marginTop: 6, fontWeight: '500' },

    section: { padding: 24, paddingTop: 100, maxWidth: 1200, alignSelf: 'center', width: '100%' },
    sectionTag: { backgroundColor: '#1a1a3a', alignSelf: 'flex-start', paddingVertical: 6, paddingHorizontal: 16, borderRadius: 20, borderWidth: 1, borderColor: COLORS.border, marginBottom: 16 },
    sectionTagText: { color: COLORS.accent, fontSize: 11, fontWeight: '700', letterSpacing: 2 },
    sectionTitle: { fontSize: width > 768 ? 48 : 28, fontWeight: '800', color: COLORS.text, marginBottom: 16, letterSpacing: -0.5 },
    sectionTitleInline: { fontSize: width > 768 ? 48 : 28, fontWeight: '800', letterSpacing: -0.5 },
    sectionSub: { fontSize: 16, color: COLORS.muted, marginBottom: 64, maxWidth: 520, lineHeight: 28 },

    featuresGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 20 },
    featureCard: { backgroundColor: COLORS.card, borderWidth: 1, borderColor: COLORS.border, borderRadius: 20, padding: 32, width: width > 768 ? '31%' : '100%' },
    featIconWrapper: { width: 52, height: 52, borderRadius: 14, justifyContent: 'center', alignItems: 'center', marginBottom: 20 },
    featIcon: { fontSize: 24 },
    featTitle: { fontSize: 18, fontWeight: '700', color: COLORS.text, marginBottom: 10 },
    featDesc: { fontSize: 14, color: COLORS.muted, lineHeight: 24 },

    metalsPreviewSection: { backgroundColor: COLORS.surface, borderTopWidth: 1, borderBottomWidth: 1, borderColor: COLORS.border, width: '100%', paddingBottom: 100 },
    previewGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 16 },
    previewCard: { backgroundColor: COLORS.card, borderRadius: 18, borderWidth: 1, width: width > 768 ? '31%' : '100%', overflow: 'hidden' },
    previewTop: { height: 5, width: '100%' },
    previewBody: { padding: 20 },
    previewHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 16 },
    previewBubble: { width: 38, height: 38, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
    previewIcon: { fontSize: 18 },
    previewName: { fontSize: 16, fontWeight: '700' },
    previewSub: { fontSize: 10, color: COLORS.muted, marginTop: 1 },
    previewPrice: { fontSize: 26, fontWeight: '900', color: COLORS.text, letterSpacing: -0.5, marginBottom: 2 },
    previewUnit: { fontSize: 10, color: COLORS.muted, marginBottom: 12 },
    previewBadge: { alignSelf: 'flex-start', paddingVertical: 4, paddingHorizontal: 10, borderRadius: 20 },
    previewBadgeText: { fontSize: 10, fontWeight: '700' },

    stepsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 20, marginTop: 20 },
    step: { width: width > 768 ? '22%' : '100%', alignItems: 'center', textAlign: 'center', padding: 20 },
    stepNumWrapper: { width: 56, height: 56, borderRadius: 16, justifyContent: 'center', alignItems: 'center', marginBottom: 20 },
    stepNum: { fontSize: 22, fontWeight: '900', color: '#fff' },
    stepTitle: { fontSize: 17, fontWeight: '700', color: COLORS.text, marginBottom: 10, textAlign: 'center' },
    stepDesc: { fontSize: 14, color: COLORS.muted, lineHeight: 24, textAlign: 'center' },

    ctaSection: { padding: 24, marginTop: 60, alignItems: 'center' },
    ctaBox: { backgroundColor: COLORS.card, borderWidth: 1, borderColor: COLORS.border, borderRadius: 28, paddingVertical: 72, paddingHorizontal: 48, alignItems: 'center', width: '100%', maxWidth: 700 },
    ctaTitle: { textAlign: 'center' },
    ctaText: { fontSize: 16, color: COLORS.muted, textAlign: 'center', marginBottom: 36, lineHeight: 27 },

    footer: { alignItems: 'center', padding: 48, borderTopWidth: 1, borderTopColor: COLORS.border, backgroundColor: COLORS.surface, marginTop: 40 },
    footerLogo: { fontSize: 24, fontWeight: '800', color: COLORS.text, marginBottom: 12 },
    footerLinks: { flexDirection: 'row', gap: 24, marginBottom: 24 },
    footerLink: { fontSize: 13, color: COLORS.muted },
    footerText: { color: COLORS.dim, fontSize: 12 }
});
