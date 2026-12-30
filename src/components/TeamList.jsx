import { useState, useEffect, useCallback, useMemo } from 'react';
import { Heart } from 'lucide-react';

const I18N = {
    fr: {
        loading: "Chargement de l'équipe...",
        error: "Impossible de charger la liste de l'équipe pour le moment.",
        retry: 'Réessayer',
        backToIntro: "Retour à l'introduction",
        backHref: '/guides/demarrage/introduction/',
        all: 'Tous',
        allRoles: 'Tous les rôles',
        direction: 'Direction',
        dev: 'Développement',
        moderation: 'Modération',
        moderationTitle: 'Modération & Blacklist',
        communication: 'Communication',
        communicationTitle: 'Communication & CM',
        team: 'Équipe',
        members: 'Membres',
        searchPlaceholder: 'Rechercher un membre...',
        clearSearch: 'Effacer la recherche',
        searchResults: 'Résultats de la recherche',
        empty: 'Aucun membre ne correspond à votre recherche ou filtre.',
        resetFilters: 'Réinitialiser les filtres',
        showLess: 'Voir moins',
        moreSuffix: 'autres...',
        inactiveHeart: "Membre de l'équipe (inactif sur Discord)",
        countSingular: 'membre',
        countPlural: 'membres',
    },
    en: {
        loading: 'Loading team...',
        error: 'Unable to load the team list at the moment.',
        retry: 'Retry',
        backToIntro: 'Back to introduction',
        backHref: '/en/guides/demarrage/introduction/',
        all: 'All',
        allRoles: 'All roles',
        direction: 'Leadership',
        dev: 'Development',
        moderation: 'Moderation',
        moderationTitle: 'Moderation & Blacklist',
        communication: 'Communication',
        communicationTitle: 'Communication & CM',
        team: 'Team',
        members: 'Members',
        searchPlaceholder: 'Search a member...',
        clearSearch: 'Clear search',
        searchResults: 'Search results',
        empty: 'No member matches your search or filter.',
        resetFilters: 'Reset filters',
        showLess: 'Show less',
        moreSuffix: 'more...',
        inactiveHeart: 'Team member (inactive on Discord)',
        countSingular: 'member',
        countPlural: 'members',
    },
    es: {
        loading: 'Cargando el equipo...',
        error: 'No se pudo cargar la lista del equipo en este momento.',
        retry: 'Reintentar',
        backToIntro: 'Volver a la introducción',
        backHref: '/es/guides/demarrage/introduction/',
        all: 'Todos',
        allRoles: 'Todos los roles',
        direction: 'Dirección',
        dev: 'Desarrollo',
        moderation: 'Moderación',
        moderationTitle: 'Moderación & Blacklist',
        communication: 'Comunicación',
        communicationTitle: 'Comunicación & CM',
        team: 'Equipo',
        members: 'Miembros',
        searchPlaceholder: 'Buscar un miembro...',
        clearSearch: 'Limpiar búsqueda',
        searchResults: 'Resultados de la búsqueda',
        empty: 'Ningún miembro coincide con tu búsqueda o filtro.',
        resetFilters: 'Restablecer filtros',
        showLess: 'Ver menos',
        moreSuffix: 'más...',
        inactiveHeart: 'Miembro del equipo (inactivo en Discord)',
        countSingular: 'miembro',
        countPlural: 'miembros',
    },
};

const CUSTOM_INFO = {
    '946098490654740580': {
        roles: ["Propriétaire", "Gérant", "Développeur", "Designeur", "Hébergeur"],
        desc: "Passionné par le développement de bots Discord et l'optimisation des performances.",
        social: [
            { icon: "fab fa-discord", url: "https://discord.gg/RZHrtzwUC2", title: "Discord" },
            { icon: "fab fa-github", url: "https://github.com/Xougui", title: "GitHub" }
        ]
    },
    '1178647820052467823': {
        roles: ["Gérant", "Développeur"],
        desc: "Développeur passionné, il gère entièrement Alt F4, son bot.",
        social: [
            { icon: "fab fa-github", url: "https://github.com/Kadawatcha", title: "GitHub" },
            { icon: "fab fa-discord", url: "https://discord.gg/2B53yNdWPG", title: "Discord" }
        ]
    },
    '1223319413760200804': {
        roles: ["Gérant Blacklist"],
        desc: "Chargé de la gestion de la Blacklist, il œuvre pour un Discord plus sain.",
        social: [
            { icon: "fab fa-youtube", url: "https://www.youtube.com/@Dogday_nap", title: "YouTube" }
        ]
    },
    '1516121157806588144': {
        roles: ["Gérant Blacklist"],
        desc: "Il gère la Blacklist.",
        social: [
            { icon: "fab fa-discord", url: "https://discord.gg/HM2gE5f52b", title: "Discord" },
            { icon: "fab fa-github", url: "https://github.com/PhantomX-Bs", title: "GitHub" }
        ]
    },
    '1259142127875657759': {
        roles: ["Gérant Blacklist"],
        desc: "Il aime un peu trop le fromage... Mais vous inquiétez pas, il gère la Blacklist avec sérieux ! Plus actif sur Discord, il reste tout de même dans notre équipe.",
        heart: true,
        social: []
    },
    '1402631368806109255': {
        roles: ["Gérant Community Manager"],
        desc: "Il se consacre à accroître la visibilité de Lyxios.",
        social: []
    },
    '1421504705535803463': {
        roles: ["Community Manager"],
        desc: "Il aide également à la visibilité et à la gestion de la communauté Lyxios.",
        social: []
    },
    '1525205870416494622': {
        roles: ["Gérant Blacklist"],
        desc: "Unique au monde, accro à Claude & Claude Code. Personne la plus drôle de cet univers (enfin, je pense). (C'est lui qui a écrit ça, moi je le pense pas).",
        social: [
            { icon: "fab fa-github", url: "https://github.com/bykalry", title: "GitHub" }
        ]
    }
};

const ROLE_ORDER = [
    "Propriétaire", "Gérant", "Développeur", "Gérant Community Manager", "Gérant Blacklist",
    "Community Manager", "Community Manager Test", "Hébergeur", "Designeur",
];

const getRoleIndex = (memberId) => {
    const info = CUSTOM_INFO[memberId];
    if (!info || !info.roles || info.roles.length === 0) return ROLE_ORDER.length;
    const indices = info.roles.map((role) => {
        const index = ROLE_ORDER.indexOf(role);
        return index === -1 ? ROLE_ORDER.length : index;
    });
    return Math.min(...indices);
};

const matchesTab = (roles, tabId) => {
    if (tabId === 'all') return true;
    if (tabId === 'direction') return roles.includes("Propriétaire") || roles.includes("Gérant");
    if (tabId === 'dev') return roles.includes("Développeur");
    if (tabId === 'moderation') return roles.includes("Gérant Blacklist");
    if (tabId === 'communication') return roles.includes("Gérant Community Manager") || roles.includes("Community Manager");
    return true;
};

export default function TeamList({ lang = 'fr' }) {
    const t = I18N[lang] || I18N.fr;
    const [staffData, setStaffData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);
    const [activeTab, setActiveTab] = useState('all');
    const [searchQuery, setSearchQuery] = useState('');
    const [expandedCards, setExpandedCards] = useState({});

    const toggleCard = (id) => {
        setExpandedCards((prev) => ({
            ...prev,
            [id]: !prev[id]
        }));
    };

    const fetchStaff = useCallback(() => {
        setLoading(true);
        setError(false);

        const isLocal = typeof window !== 'undefined' && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');
        const publicUrl = 'https://api-lyxios.xouxou-hosting.fr/api/v1/staff';
        const urls = isLocal
            ? ['http://127.0.0.1:25002/api/v1/staff', publicUrl]
            : [publicUrl];

        const parseData = (data) => {
            if (Array.isArray(data)) return data;
            if (data.status === 'success' && Array.isArray(data.staff)) return data.staff;
            return [];
        };

        const loadFrom = (index) => {
            fetch(urls[index])
                .then((res) => (res.ok ? res.json() : Promise.reject(`HTTP ${res.status}`)))
                .then((data) => {
                    setStaffData(parseData(data));
                    setLoading(false);
                })
                .catch(() => {
                    if (index + 1 < urls.length) {
                        loadFrom(index + 1);
                    } else {
                        setError(true);
                        setLoading(false);
                    }
                });
        };

        loadFrom(0);
    }, []);

    useEffect(() => {
        fetchStaff();
    }, [fetchStaff]);

    const sortedStaff = useMemo(() => {
        return [...staffData].sort((a, b) => {
            if (String(a.id) === '946098490654740580') return -1;
            if (String(b.id) === '946098490654740580') return 1;
            if (String(a.id) === '1178647820052467823') return -1;
            if (String(b.id) === '1178647820052467823') return 1;

            const roleIndexA = getRoleIndex(String(a.id));
            const roleIndexB = getRoleIndex(String(b.id));
            if (roleIndexA !== roleIndexB) return roleIndexA - roleIndexB;
            return (a.display_name || a.name).localeCompare(b.display_name || b.name);
        });
    }, [staffData]);

    const tabCounts = useMemo(() => {
        const counts = { all: sortedStaff.length, direction: 0, dev: 0, moderation: 0, communication: 0 };
        sortedStaff.forEach((member) => {
            const roles = (CUSTOM_INFO[String(member.id)] || {}).roles || [];
            if (matchesTab(roles, 'direction')) counts.direction += 1;
            if (matchesTab(roles, 'dev')) counts.dev += 1;
            if (matchesTab(roles, 'moderation')) counts.moderation += 1;
            if (matchesTab(roles, 'communication')) counts.communication += 1;
        });
        return counts;
    }, [sortedStaff]);

    const filteredStaffList = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        return sortedStaff.filter((member) => {
            const info = CUSTOM_INFO[String(member.id)] || {};
            const roles = info.roles || [];

            if (q) {
                const nameMatch = (member.display_name || member.name).toLowerCase().includes(q);
                const descMatch = (info.desc || '').toLowerCase().includes(q);
                const roleMatch = roles.some((r) => r.toLowerCase().includes(q));
                if (!nameMatch && !descMatch && !roleMatch) return false;
            }

            return matchesTab(roles, activeTab);
        });
    }, [sortedStaff, searchQuery, activeTab]);

    const groupedStaff = useMemo(() => {
        const staffGroups = [
            { id: 'direction', title: t.direction, check: (roles) => roles.includes("Propriétaire") || roles.includes("Gérant"), members: [] },
            { id: 'dev', title: t.dev, check: (roles) => roles.includes("Développeur"), members: [] },
            { id: 'team', title: t.team, check: (roles) => !roles.includes("Propriétaire") && !roles.includes("Gérant") && !roles.includes("Développeur"), members: [] }
        ];
        filteredStaffList.forEach((member) => {
            const roles = (CUSTOM_INFO[String(member.id)] || {}).roles || [];
            for (const group of staffGroups) {
                if (group.check(roles)) {
                    group.members.push(member);
                    break;
                }
            }
        });
        return staffGroups;
    }, [filteredStaffList, t.direction, t.dev, t.team]);

    if (loading) {
        return (
            <div style={{ padding: '2rem', textAlign: 'center', backgroundColor: 'var(--sl-color-bg-nav)', borderRadius: '8px', border: '1px solid var(--sl-color-gray-5)', marginTop: '1rem' }}>
                <p>{t.loading}</p>
            </div>
        );
    }

    if (error || sortedStaff.length === 0) {
        return (
            <div style={{ padding: '2rem', textAlign: 'center', backgroundColor: 'var(--sl-color-bg-nav)', borderRadius: '8px', border: '1px solid var(--sl-color-gray-5)', marginTop: '1rem' }}>
                <p>{t.error}</p>
                <button
                    type="button"
                    onClick={fetchStaff}
                    style={{
                        marginTop: '0.75rem',
                        padding: '0.45rem 1rem',
                        border: '1px solid var(--sl-color-accent)',
                        borderRadius: '6px',
                        background: 'transparent',
                        color: 'var(--sl-color-accent)',
                        fontSize: '0.9rem',
                        cursor: 'pointer',
                    }}
                >
                    {t.retry}
                </button>
            </div>
        );
    }

    const renderStaffGrid = (members) => (
        <div className="staff-grid">
            {members.map((member) => {
                const info = CUSTOM_INFO[String(member.id)] || {};
                const isExpanded = !!expandedCards[member.id];
                return (
                    <div className="staff-card" key={member.id}>
                        <div className="staff-header">
                            <div className="staff-avatar-container">
                                <img src={member.avatar_url || 'https://cdn.discordapp.com/embed/avatars/0.png'} alt={member.display_name} className="staff-avatar" />
                                {member.avatar_decoration_url && <img src={member.avatar_decoration_url} alt="Decoration" className="staff-decoration" />}
                            </div>
                            <div className="staff-identity">
                                <div className="staff-name" title={member.display_name || member.name}>
                                    <a
                                        href={`https://discord.com/users/${member.id}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="staff-name-link"
                                    >
                                        {member.display_name || member.name}
                                    </a>
                                    {info.heart && (
                                        <Heart
                                            size={16}
                                            color="#e74c3c"
                                            aria-label={t.inactiveHeart}
                                            style={{ display: 'inline', marginLeft: '0.45rem', verticalAlign: 'middle' }}
                                        />
                                    )}
                                </div>
                                {info.social && info.social.length > 0 && (
                                    <div className="staff-social">
                                        {info.social.map((s, i) => (
                                            <a key={i} href={s.url} target="_blank" rel="noopener noreferrer" title={s.title}><i className={s.icon}></i></a>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                        <div className="staff-body">
                            {info.roles && (
                                <div className="staff-roles">
                                    {info.roles.slice(0, 2).map((role, index) => (
                                        <span key={index} className="staff-role-badge">{role}</span>
                                    ))}
                                    {info.roles.length > 2 && (
                                        <button
                                            type="button"
                                            className={`staff-role-badge toggle-badge ${isExpanded ? 'expanded' : ''}`}
                                            onClick={() => toggleCard(member.id)}
                                        >
                                            {isExpanded ? t.showLess : `+${info.roles.length - 2} ${t.moreSuffix}`}
                                        </button>
                                    )}
                                    {isExpanded && info.roles.slice(2).map((role, index) => (
                                        <span key={index + 2} className="staff-role-badge extra-badge">{role}</span>
                                    ))}
                                </div>
                            )}
                            {info.desc && <div className="staff-desc">{info.desc}</div>}
                        </div>
                    </div>
                );
            })}
        </div>
    );

    const tabs = [
        { id: 'all', label: t.all, count: tabCounts.all },
        { id: 'direction', label: t.direction, count: tabCounts.direction },
        { id: 'dev', label: t.dev, count: tabCounts.dev },
        { id: 'moderation', label: t.moderation, count: tabCounts.moderation },
        { id: 'communication', label: t.communication, count: tabCounts.communication },
    ];

    const sectionTitle = searchQuery.trim() !== ''
        ? t.searchResults
        : activeTab === 'direction'
            ? t.direction
            : activeTab === 'dev'
                ? t.dev
                : activeTab === 'moderation'
                    ? t.moderationTitle
                    : activeTab === 'communication'
                        ? t.communicationTitle
                        : t.members;

    return (
        <>
            <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css" />

            <style>{`
                .team-top-bar {
                    display: flex;
                    align-items: center;
                    gap: 0.75rem;
                    margin-bottom: 1.5rem;
                    width: 100%;
                }
                .team-back-link {
                    display: inline-flex;
                    align-items: center;
                    gap: 0.45rem;
                    padding: 0.55rem 0.9rem;
                    background-color: var(--color-lyxios-green-700);
                    color: #ffffff;
                    border-radius: 10px;
                    text-decoration: none;
                    font-weight: 600;
                    font-family: 'Outfit', sans-serif;
                    font-size: 0.875rem;
                    line-height: 1.2;
                    white-space: nowrap;
                    flex-shrink: 0;
                    transition: all 0.25s ease;
                    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
                }
                .team-back-link:hover {
                    background-color: var(--color-lyxios-green-600);
                    transform: translateX(-2px);
                }
                .team-filters-container {
                    display: flex;
                    flex: 1;
                    min-width: 0;
                    flex-wrap: nowrap;
                    gap: 0.5rem;
                    justify-content: space-between;
                    align-items: center;
                    margin: 0;
                    padding: 0.35rem 0.6rem;
                    background-color: var(--sl-color-bg-nav);
                    border-radius: 10px;
                    border: 1px solid var(--sl-color-gray-5);
                    box-sizing: border-box;
                }
                .team-tabs {
                    display: flex;
                    flex-wrap: nowrap;
                    align-items: center;
                    gap: 0.2rem;
                }
                .desktop-only {
                    display: flex;
                }
                .mobile-only {
                    display: none;
                }
                .team-tab-btn {
                    display: inline-flex;
                    align-items: center;
                    gap: 0.3rem;
                    padding: 0.32rem 0.6rem;
                    line-height: 1.2;
                    white-space: nowrap;
                    border-radius: 7px !important;
                    border: 1px solid transparent;
                    margin: 0 !important;
                    cursor: pointer;
                    font-weight: 600;
                    font-family: 'Outfit', sans-serif;
                    font-size: 0.84rem;
                    background-color: transparent;
                    color: var(--sl-color-text-accent);
                    transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
                }
                .team-tab-count {
                    font-size: 0.75rem;
                    opacity: 0.75;
                    font-weight: 500;
                }
                .team-tab-btn:hover {
                    background-color: rgba(80, 132, 95, 0.1);
                    color: var(--sl-color-text);
                }
                .team-tab-btn.active {
                    background-color: var(--color-lyxios-green-700);
                    color: #ffffff;
                    box-shadow: 0 4px 12px rgba(55, 106, 69, 0.25);
                }
                .team-tab-btn:focus-visible {
                    outline: 2px solid var(--color-lyxios-green-500);
                    outline-offset: 2px;
                }
                .team-mobile-select {
                    width: 100%;
                    padding: 0.5rem 2.5rem 0.5rem 1rem;
                    border-radius: 8px;
                    border: 1px solid var(--sl-color-gray-5);
                    background-color: var(--sl-color-bg);
                    color: var(--sl-color-text);
                    font-size: 0.9rem;
                    font-family: 'Outfit', sans-serif;
                    font-weight: 600;
                    outline: none;
                    cursor: pointer;
                    appearance: none;
                    transition: all 0.25s ease;
                }
                .team-mobile-select:focus {
                    border-color: var(--sl-color-accent);
                    box-shadow: 0 0 0 2px rgba(80, 132, 95, 0.15);
                }
                .team-select-wrapper {
                    position: relative;
                    width: 100%;
                    max-width: 300px;
                    margin: 0 !important;
                }
                .team-select-arrow {
                    position: absolute;
                    right: 1rem;
                    top: 50%;
                    transform: translateY(-50%);
                    color: var(--sl-color-text-accent);
                    font-size: 0.85rem;
                    pointer-events: none;
                    margin: 0 !important;
                    line-height: 1 !important;
                }
                .team-search-wrapper {
                    position: relative;
                    width: 210px;
                    min-width: 150px;
                    flex-shrink: 1;
                    margin: 0 !important;
                }
                .team-search-input {
                    width: 100%;
                    padding: 0.38rem 2.25rem 0.38rem 2.15rem;
                    border-radius: 7px;
                    border: 1px solid var(--sl-color-gray-5);
                    background-color: var(--sl-color-bg);
                    color: var(--sl-color-text);
                    font-size: 0.875rem;
                    font-family: 'Roboto', sans-serif;
                    outline: none;
                    transition: all 0.25s ease;
                }
                .team-search-input:focus {
                    border-color: var(--sl-color-accent);
                    box-shadow: 0 0 0 2px rgba(80, 132, 95, 0.15);
                }
                .team-search-icon {
                    position: absolute;
                    left: 0.85rem;
                    top: 50%;
                    transform: translateY(-50%);
                    color: var(--sl-color-gray-3);
                    font-size: 0.85rem;
                    pointer-events: none;
                }
                .team-search-clear {
                    position: absolute;
                    right: 0.55rem;
                    top: 50%;
                    transform: translateY(-50%);
                    background: transparent;
                    border: none;
                    color: var(--sl-color-gray-3);
                    font-size: 1.15rem;
                    line-height: 1;
                    cursor: pointer;
                    padding: 0.15rem 0.35rem;
                    margin: 0 !important;
                    border-radius: 4px;
                }
                .team-search-clear:hover {
                    color: var(--sl-color-white);
                    background-color: var(--sl-color-gray-6);
                }
                .team-group-heading {
                    display: flex;
                    align-items: center;
                    gap: 0.6rem;
                    margin-top: 2rem;
                }
                .team-group-count {
                    font-size: 0.75rem;
                    font-weight: 600;
                    padding: 0.1rem 0.55rem;
                    border-radius: 999px;
                    background-color: var(--sl-color-gray-6);
                    color: var(--sl-color-gray-2);
                }

                @media (max-width: 768px) {
                    .desktop-only {
                        display: none !important;
                    }
                    .mobile-only {
                        display: block !important;
                    }
                    .team-top-bar {
                        flex-direction: column;
                        align-items: stretch;
                    }
                    .team-back-link {
                        justify-content: center;
                    }
                    .team-filters-container {
                        flex-direction: column;
                        align-items: center;
                        gap: 0.75rem;
                        padding: 0.75rem;
                    }
                    .team-select-wrapper,
                    .team-search-wrapper {
                        max-width: 300px;
                        width: 100%;
                    }
                }

                @media (max-width: 480px) {
                    .staff-card {
                        padding: 1rem !important;
                    }
                    .staff-header {
                        gap: 0.75rem !important;
                        padding-bottom: 0.75rem !important;
                    }
                    .staff-avatar-container {
                        width: 60px !important;
                        height: 60px !important;
                    }
                    .staff-name {
                        font-size: 1.15rem !important;
                    }
                    .staff-desc {
                        font-size: 0.9rem !important;
                    }
                }

                .staff-card {
                    transition: transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1), border-color 0.3s ease, box-shadow 0.3s ease !important;
                    gap: 0.5rem !important;
                }
                .staff-card:hover {
                    transform: translateY(-6px) scale(1.01) !important;
                    box-shadow: 0 12px 24px -10px rgba(80, 132, 95, 0.3) !important;
                }
                .staff-name-link {
                    color: inherit;
                    text-decoration: none;
                }
                .staff-name-link:hover {
                    text-decoration: underline;
                }

                .staff-header {
                    border-bottom: 1px solid rgba(255, 255, 255, 0.05) !important;
                    margin-bottom: 0 !important;
                    padding-bottom: 0.5rem !important;
                }
                .staff-roles {
                    margin-top: 0 !important;
                    min-height: auto !important;
                    margin-bottom: 0 !important;
                    display: flex;
                    flex-wrap: wrap;
                    gap: 0.4rem !important;
                }
                .staff-role-badge {
                    background-color: rgba(80, 132, 95, 0.08) !important;
                    border: 1px solid rgba(80, 132, 95, 0.25) !important;
                    color: var(--sl-color-text-accent) !important;
                    font-size: 0.7rem !important;
                    padding: 0.25rem 0.65rem !important;
                    border-radius: 20px !important;
                    font-weight: 600 !important;
                    text-transform: uppercase !important;
                    letter-spacing: 0.5px !important;
                    display: inline-flex !important;
                    align-items: center !important;
                }
                .toggle-badge {
                    background-color: var(--color-lyxios-green-700) !important;
                    color: #ffffff !important;
                    border: 1px solid transparent !important;
                    cursor: pointer !important;
                    transition: all 0.2s ease !important;
                }
                .toggle-badge:hover {
                    background-color: var(--color-lyxios-green-600) !important;
                    transform: scale(1.05);
                }
                .toggle-badge.expanded {
                    background-color: var(--sl-color-gray-5) !important;
                    color: var(--sl-color-text) !important;
                }
                .staff-desc {
                    margin-top: 0.75rem !important;
                    font-size: 0.92rem !important;
                    line-height: 1.5 !important;
                }
            `}</style>

            <div className="team-top-bar">
                <a href={t.backHref} className="team-back-link">
                    <i className="fas fa-arrow-left"></i>
                    {t.backToIntro}
                </a>

                <div className="team-filters-container">
                <div className="team-tabs desktop-only" role="tablist">
                    {tabs.map((tab) => (
                        <button
                            type="button"
                            role="tab"
                            aria-selected={activeTab === tab.id}
                            key={tab.id}
                            className={`team-tab-btn ${activeTab === tab.id ? 'active' : ''}`}
                            onClick={() => setActiveTab(tab.id)}
                        >
                            {tab.label}
                            <span className="team-tab-count">{tab.count}</span>
                        </button>
                    ))}
                </div>

                <div className="mobile-only team-select-wrapper">
                    <select
                        value={activeTab}
                        onChange={(e) => setActiveTab(e.target.value)}
                        className="team-mobile-select"
                    >
                        <option value="all">{t.allRoles} ({tabCounts.all})</option>
                        <option value="direction">{t.direction} ({tabCounts.direction})</option>
                        <option value="dev">{t.dev} ({tabCounts.dev})</option>
                        <option value="moderation">{t.moderation} ({tabCounts.moderation})</option>
                        <option value="communication">{t.communication} ({tabCounts.communication})</option>
                    </select>
                    <i className="fas fa-chevron-down team-select-arrow"></i>
                </div>

                <div className="team-search-wrapper">
                    <input
                        type="text"
                        placeholder={t.searchPlaceholder}
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="team-search-input"
                    />
                    <i className="fas fa-search team-search-icon"></i>
                    {searchQuery && (
                        <button
                            type="button"
                            className="team-search-clear"
                            aria-label={t.clearSearch}
                            onClick={() => setSearchQuery('')}
                        >
                            ×
                        </button>
                    )}
                </div>
                </div>
            </div>

            {activeTab === 'all' && searchQuery.trim() === '' ? (
                groupedStaff.map((group) => (
                    group.members.length > 0 && (
                        <div key={group.id}>
                            <h2 className="team-group-heading">
                                <span>{group.title}</span>
                                <span className="team-group-count">{group.members.length}</span>
                            </h2>
                            {renderStaffGrid(group.members)}
                        </div>
                    )
                ))
            ) : (
                <div>
                    <h2 className="team-group-heading">
                        <span>{sectionTitle}</span>
                        <span className="team-group-count">{filteredStaffList.length}</span>
                    </h2>
                    {filteredStaffList.length > 0 ? (
                        renderStaffGrid(filteredStaffList)
                    ) : (
                        <div style={{ padding: '2rem', textAlign: 'center', backgroundColor: 'var(--sl-color-bg-nav)', borderRadius: '8px', border: '1px solid var(--sl-color-gray-5)' }}>
                            <p>{t.empty}</p>
                            <button
                                type="button"
                                onClick={() => {
                                    setSearchQuery('');
                                    setActiveTab('all');
                                }}
                                style={{
                                    marginTop: '0.75rem',
                                    padding: '0.45rem 1rem',
                                    border: '1px solid var(--sl-color-accent)',
                                    borderRadius: '6px',
                                    background: 'transparent',
                                    color: 'var(--sl-color-accent)',
                                    fontSize: '0.9rem',
                                    cursor: 'pointer',
                                }}
                            >
                                {t.resetFilters}
                            </button>
                        </div>
                    )}
                </div>
            )}
        </>
    );
}