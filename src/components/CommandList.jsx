import { useState, useEffect, useCallback, useMemo } from 'react';

const I18N = {
    fr: {
        loading: 'Chargement des commandes...',
        error: 'Impossible de charger la liste des commandes pour le moment.',
        retry: 'Réessayer',
        searchPlaceholder: 'Rechercher une commande, un paramètre ou une catégorie...',
        searchAria: 'Rechercher une commande',
        clearSearch: 'Effacer la recherche',
        allCategories: 'Toutes',
        otherCategory: 'Autres',
        commandCol: 'Commande',
        descriptionCol: 'Description',
        empty: 'Aucun résultat trouvé.',
        resetFilters: 'Réinitialiser les filtres',
        copyAria: 'Copier la commande',
        copied: 'Copié',
        countSingular: 'commande',
        countPlural: 'commandes',
        displayed: 'affichées',
    },
    en: {
        loading: 'Loading commands...',
        error: 'Unable to load the commands list at the moment.',
        retry: 'Retry',
        searchPlaceholder: 'Search a command, parameter, or category...',
        searchAria: 'Search a command',
        clearSearch: 'Clear search',
        allCategories: 'All',
        otherCategory: 'Others',
        commandCol: 'Command',
        descriptionCol: 'Description',
        empty: 'No results found.',
        resetFilters: 'Reset filters',
        copyAria: 'Copy command',
        copied: 'Copied',
        countSingular: 'command',
        countPlural: 'commands',
        displayed: 'shown',
    },
    es: {
        loading: 'Cargando comandos...',
        error: 'No se pudo cargar la lista de comandos en este momento.',
        retry: 'Reintentar',
        searchPlaceholder: 'Buscar un comando, parámetro o categoría...',
        searchAria: 'Buscar un comando',
        clearSearch: 'Limpiar búsqueda',
        allCategories: 'Todas',
        otherCategory: 'Otros',
        commandCol: 'Comando',
        descriptionCol: 'Descripción',
        empty: 'No se encontraron resultados.',
        resetFilters: 'Restablecer filtros',
        copyAria: 'Copiar comando',
        copied: 'Copiado',
        countSingular: 'comando',
        countPlural: 'comandos',
        displayed: 'mostrados',
    },
};

export default function CommandList({ lang = 'fr' }) {
    const t = I18N[lang] || I18N.fr;
    const [commands, setCommands] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('__all__');
    const [copiedName, setCopiedName] = useState(null);

    const fetchCommands = useCallback(() => {
        setLoading(true);
        setError(false);

        const isLocal = typeof window !== 'undefined' && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');
        const configuredUrl = import.meta.env.PUBLIC_API_COMMANDS_URL;
        const apiUrl = configuredUrl || (isLocal
            ? 'http://localhost:25002/api/v1/public/commands'
            : 'https://api-lyxios.xouxou-hosting.fr/api/v1/public/commands');

        fetch(apiUrl)
            .then((res) => (res.ok ? res.json() : Promise.reject(`HTTP ${res.status}`)))
            .then((data) => {
                if (Array.isArray(data)) {
                    setCommands(data);
                } else if (data.status === 'success' && data.data && Array.isArray(data.data.commands)) {
                    setCommands(data.data.commands);
                } else if (data.status === 'success' && Array.isArray(data.commands)) {
                    setCommands(data.commands);
                } else {
                    setCommands([]);
                }
                setLoading(false);
            })
            .catch(() => {
                setError(true);
                setLoading(false);
            });
    }, []);

    useEffect(() => {
        fetchCommands();
    }, [fetchCommands]);

    useEffect(() => {
        if (!loading && !error && commands.length > 0) {
            const timeoutId = setTimeout(() => {
                const tocContainer = document.querySelector('starlight-toc nav > ul') || document.querySelector('.right-sidebar nav > ul');
                if (tocContainer) {
                    const categories = document.querySelectorAll('.category-section h2');
                    categories.forEach((heading) => {
                        if (!tocContainer.querySelector(`a[href="#${heading.id}"]`)) {
                            const li = document.createElement('li');
                            const a = document.createElement('a');
                            a.href = `#${heading.id}`;
                            a.textContent = heading.dataset.title || heading.textContent;
                            li.appendChild(a);
                            tocContainer.appendChild(li);
                        }
                    });
                }
            }, 100);
            return () => clearTimeout(timeoutId);
        }
    }, [loading, error, commands, selectedCategory, searchTerm]);

    const slugify = (text) => {
        return text
            .toString()
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/(^-|-$)+/g, '');
    };

    const normalizedCommands = useMemo(() => {
        return commands.map((cmd) => {
            const match = cmd.name.match(/<\/([^:]+):/);
            const cleanName = match ? `/${match[1]}` : cmd.name;
            return {
                ...cmd,
                name: cleanName,
                category: cmd.categorie || t.otherCategory,
                description: cmd.description || '',
                params: Array.isArray(cmd.params) ? cmd.params : [],
            };
        });
    }, [commands, t.otherCategory]);

    const categoryCounts = useMemo(() => {
        const counts = {};
        normalizedCommands.forEach((cmd) => {
            counts[cmd.category] = (counts[cmd.category] || 0) + 1;
        });
        return Object.keys(counts)
            .sort()
            .map((name) => ({ name, count: counts[name] }));
    }, [normalizedCommands]);

    const filteredGroups = useMemo(() => {
        const grouped = {};
        const term = searchTerm.trim().toLowerCase();

        normalizedCommands.forEach((cmd) => {
            if (selectedCategory !== '__all__' && cmd.category !== selectedCategory) {
                return;
            }
            if (term) {
                const inName = cmd.name.toLowerCase().includes(term);
                const inDesc = cmd.description.toLowerCase().includes(term);
                const inCat = cmd.category.toLowerCase().includes(term);
                const inParams = cmd.params.some((p) => String(p).toLowerCase().includes(term));
                if (!inName && !inDesc && !inCat && !inParams) {
                    return;
                }
            }
            if (!grouped[cmd.category]) {
                grouped[cmd.category] = [];
            }
            grouped[cmd.category].push(cmd);
        });

        return Object.keys(grouped)
            .sort()
            .map((category) => ({
                category,
                slug: slugify(category),
                cmds: grouped[category],
            }));
    }, [normalizedCommands, searchTerm, selectedCategory]);

    const totalDisplayed = useMemo(
        () => filteredGroups.reduce((acc, g) => acc + g.cmds.length, 0),
        [filteredGroups]
    );

    const handleCopy = async (cmdName) => {
        try {
            await navigator.clipboard.writeText(cmdName);
            setCopiedName(cmdName);
            setTimeout(() => {
                setCopiedName((prev) => (prev === cmdName ? null : prev));
            }, 1500);
        } catch {
            return;
        }
    };

    if (loading) {
        return (
            <div className="cmd-state-box">
                <p>{t.loading}</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="cmd-state-box cmd-state-error">
                <p>{t.error}</p>
                <button type="button" className="cmd-retry-btn" onClick={fetchCommands}>
                    {t.retry}
                </button>
            </div>
        );
    }

    return (
        <div className="command-list-container">
            <div className="cmd-toolbar">
                <div className="search-wrapper">
                    <input
                        type="text"
                        id="command-search"
                        placeholder={t.searchPlaceholder}
                        aria-label={t.searchAria}
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                    {searchTerm && (
                        <button
                            type="button"
                            className="search-clear-btn"
                            aria-label={t.clearSearch}
                            onClick={() => setSearchTerm('')}
                        >
                            ×
                        </button>
                    )}
                </div>

                <div className="cmd-count">
                    {totalDisplayed} / {normalizedCommands.length}{' '}
                    {normalizedCommands.length > 1 ? t.countPlural : t.countSingular} {t.displayed}
                </div>
            </div>

            {categoryCounts.length > 1 && (
                <div className="category-filters" role="tablist" aria-label="Categories">
                    <button
                        type="button"
                        role="tab"
                        aria-selected={selectedCategory === '__all__'}
                        className={`category-pill${selectedCategory === '__all__' ? ' active' : ''}`}
                        onClick={() => setSelectedCategory('__all__')}
                    >
                        {t.allCategories} <span className="pill-count">{normalizedCommands.length}</span>
                    </button>
                    {categoryCounts.map((cat) => (
                        <button
                            type="button"
                            role="tab"
                            key={cat.name}
                            aria-selected={selectedCategory === cat.name}
                            className={`category-pill${selectedCategory === cat.name ? ' active' : ''}`}
                            onClick={() => setSelectedCategory(cat.name)}
                        >
                            {cat.name} <span className="pill-count">{cat.count}</span>
                        </button>
                    ))}
                </div>
            )}

            {filteredGroups.map((group) => (
                <div className="category-section" key={group.category}>
                    <h2 id={group.slug} className="category-title" data-title={group.category}>
                        <span>{group.category}</span>
                        <span className="category-badge">{group.cmds.length}</span>
                    </h2>
                    <div className="cmd-table-wrapper">
                        <table>
                            <thead>
                                <tr>
                                    <th style={{ width: '40%' }}>{t.commandCol}</th>
                                    <th>{t.descriptionCol}</th>
                                </tr>
                            </thead>
                            <tbody className="command-group">
                                {group.cmds.map((cmd, index) => (
                                    <tr className="command-row" key={`${cmd.name}-${index}`}>
                                        <td>
                                            <div className="cmd-name-wrapper">
                                                <div className="cmd-code-line">
                                                    <code>{cmd.name}</code>
                                                    <button
                                                        type="button"
                                                        className={`cmd-copy-btn${copiedName === cmd.name ? ' copied' : ''}`}
                                                        aria-label={`${t.copyAria} ${cmd.name}`}
                                                        onClick={() => handleCopy(cmd.name)}
                                                    >
                                                        {copiedName === cmd.name ? t.copied : '⧉'}
                                                    </button>
                                                </div>
                                                {cmd.params.length > 0 && (
                                                    <span className="cmd-params">
                                                        {cmd.params.map((p, i) => (
                                                            <span key={i} className="param-tag">{p}</span>
                                                        ))}
                                                    </span>
                                                )}
                                            </div>
                                        </td>
                                        <td>{cmd.description}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            ))}

            {filteredGroups.length === 0 && (
                <div className="cmd-state-box">
                    <p className="empty-message">{t.empty}</p>
                    <button
                        type="button"
                        className="cmd-retry-btn"
                        onClick={() => {
                            setSearchTerm('');
                            setSelectedCategory('__all__');
                        }}
                    >
                        {t.resetFilters}
                    </button>
                </div>
            )}
        </div>
    );
}