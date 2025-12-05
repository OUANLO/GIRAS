// GIRAS - Composants React réutilisables

const { useState, useEffect, useCallback, useMemo, createContext, useContext } = React;

// Contexte de l'application
const AppContext = createContext(null);

// Icônes
const Icons = {
    Home: () => React.createElement('i', { className: 'fas fa-home' }),
    Risk: () => React.createElement('i', { className: 'fas fa-exclamation-triangle' }),
    Activity: () => React.createElement('i', { className: 'fas fa-tasks' }),
    Indicator: () => React.createElement('i', { className: 'fas fa-chart-line' }),
    Performance: () => React.createElement('i', { className: 'fas fa-trophy' }),
    Dashboard: () => React.createElement('i', { className: 'fas fa-tachometer-alt' }),
    Admin: () => React.createElement('i', { className: 'fas fa-cog' }),
    Logout: () => React.createElement('i', { className: 'fas fa-sign-out-alt' }),
    User: () => React.createElement('i', { className: 'fas fa-user' }),
    Plus: () => React.createElement('i', { className: 'fas fa-plus' }),
    Edit: () => React.createElement('i', { className: 'fas fa-edit' }),
    Delete: () => React.createElement('i', { className: 'fas fa-trash' }),
    View: () => React.createElement('i', { className: 'fas fa-eye' }),
    Download: () => React.createElement('i', { className: 'fas fa-download' }),
    Search: () => React.createElement('i', { className: 'fas fa-search' }),
    Filter: () => React.createElement('i', { className: 'fas fa-filter' }),
    Reset: () => React.createElement('i', { className: 'fas fa-redo' }),
    Save: () => React.createElement('i', { className: 'fas fa-save' }),
    Close: () => React.createElement('i', { className: 'fas fa-times' }),
    Check: () => React.createElement('i', { className: 'fas fa-check' }),
    Warning: () => React.createElement('i', { className: 'fas fa-exclamation' }),
    List: () => React.createElement('i', { className: 'fas fa-list' }),
    Chart: () => React.createElement('i', { className: 'fas fa-chart-bar' }),
    Map: () => React.createElement('i', { className: 'fas fa-map' }),
    Calendar: () => React.createElement('i', { className: 'fas fa-calendar' }),
    Clock: () => React.createElement('i', { className: 'fas fa-clock' }),
    Building: () => React.createElement('i', { className: 'fas fa-building' }),
    Users: () => React.createElement('i', { className: 'fas fa-users' }),
    Key: () => React.createElement('i', { className: 'fas fa-key' }),
    Mail: () => React.createElement('i', { className: 'fas fa-envelope' }),
    Info: () => React.createElement('i', { className: 'fas fa-info-circle' }),
    Expand: () => React.createElement('i', { className: 'fas fa-expand' }),
    Members: () => React.createElement('i', { className: 'fas fa-user-friends' }),
    Spinner: () => React.createElement('i', { className: 'fas fa-spinner fa-spin' }),
    Times: () => React.createElement('i', { className: 'fas fa-times' }),
    Cog: () => React.createElement('i', { className: 'fas fa-cog' }),
    ChartPie: () => React.createElement('i', { className: 'fas fa-chart-pie' }),
    Broadcast: () => React.createElement('i', { className: 'fas fa-broadcast-tower' })
};

// Composant Modal
const Modal = ({ isOpen, onClose, title, children, size = 'md' }) => {
    if (!isOpen) return null;

    const sizeClasses = {
        sm: 'max-w-md',
        md: 'max-w-2xl',
        lg: 'max-w-4xl',
        xl: 'max-w-6xl',
        full: 'max-w-[95vw]'
    };

    return React.createElement('div', {
        className: 'fixed inset-0 z-50 flex items-center justify-center p-4 modal-overlay bg-black/50'
    },
        React.createElement('div', {
            className: `bg-white rounded-xl shadow-2xl w-full ${sizeClasses[size]} max-h-[90vh] overflow-hidden flex flex-col fade-in`
        },
            React.createElement('div', {
                className: 'flex items-center justify-between p-4 border-b bg-gradient-to-r from-cnam-blue to-cnam-blue-dark text-white'
            },
                React.createElement('h3', { className: 'font-semibold text-lg' }, title),
                React.createElement('button', {
                    onClick: onClose,
                    className: 'p-2 hover:bg-white/20 rounded-lg transition'
                }, React.createElement(Icons.Close))
            ),
            React.createElement('div', { className: 'p-4 overflow-y-auto flex-1' }, children)
        )
    );
};

// Composant Button
const Button = ({ children, onClick, variant = 'primary', size = 'md', disabled = false, className = '', type = 'button' }) => {
    const variants = {
        primary: 'btn-primary text-white',
        secondary: 'bg-gray-200 text-gray-700 hover:bg-gray-300',
        danger: 'bg-red-500 text-white hover:bg-red-600',
        success: 'bg-green-500 text-white hover:bg-green-600',
        warning: 'bg-yellow-500 text-white hover:bg-yellow-600',
        outline: 'border-2 border-cnam-blue text-cnam-blue hover:bg-cnam-blue hover:text-white'
    };

    const sizes = {
        sm: 'px-3 py-1 text-sm',
        md: 'px-4 py-2',
        lg: 'px-6 py-3 text-lg'
    };

    return React.createElement('button', {
        onClick,
        disabled,
        type,
        className: `rounded-lg font-medium transition-all flex items-center justify-center gap-2 ${variants[variant]} ${sizes[size]} ${disabled ? 'opacity-50 cursor-not-allowed' : ''} ${className}`
    }, children);
};

// Composant StatCard
const StatCard = ({ title, value, icon, color = 'blue', subtitle }) => {
    const colors = {
        blue: 'from-cnam-blue to-cnam-blue-dark',
        green: 'from-green-500 to-green-600',
        orange: 'from-orange-500 to-orange-600',
        red: 'from-red-500 to-red-600',
        purple: 'from-purple-500 to-purple-600',
        yellow: 'from-yellow-500 to-yellow-600'
    };

    return React.createElement('div', { className: 'stat-card rounded-xl p-4 card-hover' },
        React.createElement('div', { className: 'flex items-center gap-4' },
            React.createElement('div', {
                className: `w-12 h-12 rounded-lg bg-gradient-to-br ${colors[color]} flex items-center justify-center text-white text-xl`
            }, icon),
            React.createElement('div', { className: 'flex-1 min-w-0' },
                React.createElement('p', { className: 'text-gray-500 text-sm truncate' }, title),
                React.createElement('p', { className: 'text-2xl font-bold text-giras-navy' }, value),
                subtitle && React.createElement('p', { className: 'text-xs text-gray-400 truncate' }, subtitle)
            )
        )
    );
};

// Composant ProgressBar
const ProgressBar = ({ value, max = 100, color = 'blue', label, showValue = true, height = 'h-4' }) => {
    const percentage = max > 0 ? Math.min((value / max) * 100, 100) : 0;
    const colors = {
        blue: 'bg-cnam-blue',
        green: 'bg-green-500',
        orange: 'bg-orange-500',
        red: 'bg-red-500',
        yellow: 'bg-yellow-500'
    };

    return React.createElement('div', { className: 'w-full' },
        label && React.createElement('p', { className: 'text-sm text-gray-600 mb-1' }, label),
        React.createElement('div', { className: 'flex items-center gap-2' },
            React.createElement('div', { className: `flex-1 ${height} bg-gray-200 rounded-full overflow-hidden` },
                React.createElement('div', {
                    className: `h-full ${colors[color]} progress-bar rounded-full`,
                    style: { width: `${percentage}%` }
                })
            ),
            showValue && React.createElement('span', { className: 'text-sm font-medium text-gray-600 w-16 text-right' }, 
                `${value}/${max}`
            )
        )
    );
};

// Composant Sidebar
const Sidebar = ({ items, activeItem, setActiveItem }) => {
    return React.createElement('div', {
        className: 'w-56 bg-giras-navy rounded-xl p-3 h-fit sticky top-36 flex-shrink-0'
    },
        items.map(item =>
            React.createElement('button', {
                key: item.id,
                onClick: () => item.disabled ? null : setActiveItem(item.id),
                className: `sidebar-btn w-full flex items-center gap-3 px-4 py-3 rounded-lg text-white text-sm mb-2 whitespace-nowrap
                    ${activeItem === item.id ? 'active' : 'hover:bg-white/10'}
                    ${item.disabled ? 'opacity-50 cursor-not-allowed' : ''}
                `
            },
                item.icon,
                React.createElement('span', null, item.label)
            )
        )
    );
};

// Composant FilterBar
const FilterBar = ({ children, className = '' }) => {
    return React.createElement('div', { className: `bg-white rounded-xl p-4 shadow ${className}` },
        React.createElement('div', { className: 'filter-row' }, children)
    );
};

// Composant SelectFilter
const SelectFilter = ({ value, onChange, options, placeholder, disabled = false, className = '' }) => {
    return React.createElement('select', {
        value: value || '',
        onChange: (e) => onChange(e.target.value),
        disabled,
        className: `border rounded-lg px-3 py-2 text-sm ${disabled ? 'bg-gray-100 cursor-not-allowed' : ''} ${className}`
    },
        React.createElement('option', { value: '' }, placeholder),
        options.map((opt, idx) =>
            React.createElement('option', { key: idx, value: opt.value }, opt.label)
        )
    );
};

// Composant SearchInput
const SearchInput = ({ value, onChange, placeholder = 'Rechercher...' }) => {
    return React.createElement('div', { className: 'relative flex-1 min-w-[200px]' },
        React.createElement('input', {
            type: 'text',
            placeholder,
            value: value || '',
            onChange: (e) => onChange(e.target.value),
            className: 'w-full border rounded-lg px-3 py-2 pl-10 text-sm'
        }),
        React.createElement('span', {
            className: 'absolute left-3 top-1/2 -translate-y-1/2 text-gray-400'
        }, React.createElement(Icons.Search))
    );
};

// Composant DataTable
const DataTable = ({ columns, data, actions, emptyMessage = 'Aucune donnée', onRowClick }) => {
    return React.createElement('div', { className: 'bg-white rounded-xl shadow overflow-hidden' },
        React.createElement('div', { className: 'table-container' },
            React.createElement('table', { className: 'w-full' },
                React.createElement('thead', { className: 'bg-gradient-to-r from-cnam-blue to-cnam-blue-dark text-white' },
                    React.createElement('tr', null,
                        columns.map((col, idx) =>
                            React.createElement('th', {
                                key: idx,
                                className: `text-${col.align || 'left'} ${col.className || ''}`
                            }, col.label)
                        ),
                        actions && React.createElement('th', { className: 'text-center' }, 'Actions')
                    )
                ),
                React.createElement('tbody', { className: 'divide-y' },
                    data.length === 0 ?
                        React.createElement('tr', null,
                            React.createElement('td', {
                                colSpan: columns.length + (actions ? 1 : 0),
                                className: 'text-center py-8 text-gray-500'
                            }, emptyMessage)
                        ) :
                        data.map((row, rowIdx) =>
                            React.createElement('tr', {
                                key: row.id || rowIdx,
                                className: `hover:bg-gray-50 ${onRowClick ? 'cursor-pointer' : ''}`,
                                onClick: onRowClick ? () => onRowClick(row) : undefined
                            },
                                columns.map((col, colIdx) =>
                                    React.createElement('td', {
                                        key: colIdx,
                                        className: `${col.align === 'center' ? 'text-center' : ''} ${col.cellClassName || ''}`,
                                        title: col.truncate ? row[col.key] : undefined
                                    },
                                        col.render ? col.render(row) : (row[col.key] || '-')
                                    )
                                ),
                                actions && React.createElement('td', null,
                                    React.createElement('div', { className: 'flex items-center justify-center gap-1' },
                                        actions(row)
                                    )
                                )
                            )
                        )
                )
            )
        )
    );
};

// Composant ActionButton (pour les tables)
const ActionButton = ({ icon, onClick, color = 'blue', title, disabled = false }) => {
    const colors = {
        blue: 'text-blue-500 hover:bg-blue-50',
        red: 'text-red-500 hover:bg-red-50',
        green: 'text-green-500 hover:bg-green-50',
        orange: 'text-orange-500 hover:bg-orange-50',
        gray: 'text-gray-500 hover:bg-gray-100'
    };

    return React.createElement('button', {
        onClick: (e) => { e.stopPropagation(); onClick(); },
        className: `p-1.5 rounded transition ${colors[color]} ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`,
        title,
        disabled
    }, icon);
};

// Composant FormField
const FormField = ({ label, required, children, error, className = '' }) => {
    return React.createElement('div', { className },
        React.createElement('label', { className: 'block text-sm font-medium text-gray-700 mb-1' },
            label,
            required && React.createElement('span', { className: 'text-red-500 ml-1' }, '*')
        ),
        children,
        error && React.createElement('p', { className: 'text-red-500 text-xs mt-1' }, error)
    );
};

// Composant Input
const Input = ({ type = 'text', value, onChange, placeholder, disabled = false, className = '', ...props }) => {
    return React.createElement('input', {
        type,
        value: value || '',
        onChange: (e) => onChange(e.target.value),
        placeholder,
        disabled,
        className: `w-full border rounded-lg px-3 py-2 text-sm ${disabled ? 'bg-gray-100 cursor-not-allowed' : ''} ${className}`,
        ...props
    });
};

// Composant TextArea
const TextArea = ({ value, onChange, placeholder, disabled = false, rows = 3, className = '' }) => {
    return React.createElement('textarea', {
        value: value || '',
        onChange: (e) => onChange(e.target.value),
        placeholder,
        disabled,
        rows,
        className: `w-full border rounded-lg px-3 py-2 text-sm ${disabled ? 'bg-gray-100 cursor-not-allowed' : ''} ${className}`
    });
};

// Composant Select
const Select = ({ value, onChange, options, placeholder, disabled = false, className = '' }) => {
    return React.createElement('select', {
        value: value || '',
        onChange: (e) => onChange(e.target.value),
        disabled,
        className: `w-full border rounded-lg px-3 py-2 text-sm ${disabled ? 'bg-gray-100 cursor-not-allowed' : ''} ${className}`
    },
        placeholder && React.createElement('option', { value: '' }, placeholder),
        options.map((opt, idx) =>
            React.createElement('option', { key: idx, value: typeof opt === 'object' ? opt.value : opt },
                typeof opt === 'object' ? opt.label : opt
            )
        )
    );
};

// Composant Badge
const Badge = ({ children, color = 'blue', className = '' }) => {
    const colors = {
        blue: 'bg-blue-100 text-blue-700',
        green: 'bg-green-100 text-green-700',
        red: 'bg-red-100 text-red-700',
        orange: 'bg-orange-100 text-orange-700',
        yellow: 'bg-yellow-100 text-yellow-700',
        gray: 'bg-gray-100 text-gray-700',
        purple: 'bg-purple-100 text-purple-700'
    };

    return React.createElement('span', {
        className: `px-2 py-1 rounded-full text-xs font-medium ${colors[color]} ${className}`
    }, children);
};

// Composant Alert
const Alert = ({ type = 'info', children, className = '' }) => {
    const types = {
        info: 'bg-blue-50 border-blue-200 text-blue-700',
        success: 'bg-green-50 border-green-200 text-green-700',
        warning: 'bg-yellow-50 border-yellow-200 text-yellow-700',
        error: 'bg-red-50 border-red-200 text-red-700'
    };

    const icons = {
        info: Icons.Info,
        success: Icons.Check,
        warning: Icons.Warning,
        error: Icons.Times
    };

    const Icon = icons[type];

    return React.createElement('div', {
        className: `p-4 rounded-xl border ${types[type]} flex items-center gap-3 ${className}`
    },
        React.createElement(Icon),
        React.createElement('div', null, children)
    );
};

// Composant Tabs
const Tabs = ({ tabs, activeTab, setActiveTab }) => {
    return React.createElement('div', { className: 'border-b mb-4' },
        React.createElement('div', { className: 'flex gap-1' },
            tabs.map(tab =>
                React.createElement('button', {
                    key: tab.id,
                    onClick: () => setActiveTab(tab.id),
                    className: `px-4 py-2 text-sm font-medium rounded-t-lg transition
                        ${activeTab === tab.id 
                            ? 'bg-cnam-blue text-white' 
                            : 'text-gray-600 hover:bg-gray-100'}`
                }, tab.label)
            )
        )
    );
};

// Composant ConfirmDialog
const ConfirmDialog = ({ isOpen, onClose, onConfirm, title, message }) => {
    if (!isOpen) return null;

    return React.createElement(Modal, { isOpen, onClose, title: title || 'Confirmation', size: 'sm' },
        React.createElement('p', { className: 'text-gray-600 mb-6' }, message),
        React.createElement('div', { className: 'flex justify-end gap-2' },
            React.createElement(Button, { variant: 'secondary', onClick: onClose }, 'Annuler'),
            React.createElement(Button, { variant: 'danger', onClick: onConfirm }, 'Confirmer')
        )
    );
};

// Composant Loader
const Loader = ({ message = 'Chargement...' }) => {
    return React.createElement('div', { className: 'flex flex-col items-center justify-center py-12' },
        React.createElement('div', { className: 'text-cnam-blue text-4xl mb-4' },
            React.createElement(Icons.Spinner)
        ),
        React.createElement('p', { className: 'text-gray-500' }, message)
    );
};

// Composant EmptyState
const EmptyState = ({ icon, title, description, action }) => {
    return React.createElement('div', { className: 'text-center py-12' },
        React.createElement('div', { className: 'text-gray-300 text-6xl mb-4' }, icon),
        React.createElement('h3', { className: 'text-lg font-semibold text-gray-700 mb-2' }, title),
        description && React.createElement('p', { className: 'text-gray-500 mb-4' }, description),
        action
    );
};
