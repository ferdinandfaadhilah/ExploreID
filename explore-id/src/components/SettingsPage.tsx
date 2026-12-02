import { useState, type ReactNode } from "react";
import type { Destination } from "../data/destinations";
import { useLanguage } from "../hooks/useLanguage";
import { usePersistedBoolean } from "../hooks/usePersistedBoolean";
import type { AppearanceTheme } from "../hooks/useAppearance";
import type { Language } from "../i18n/translations";
import { getUserDisplayName, type AppUser } from "../types";

type SettingsCategory =
  | "Account & Profile"
  | "Favorites"
  | "Notifications"
  | "Language & Region"
  | "Privacy"
  | "Appearance"
  | "About";

type SettingsPageProps = {
  user: AppUser | null | undefined;
  profileAvatar: string | null;
  accountInitials: string;
  favoriteDestinations: Destination[];
  renderCard: (item: Destination) => ReactNode;
  personalizedContent: boolean;
  onPersonalizedContentChange: (value: boolean) => void;
  appearanceTheme: AppearanceTheme;
  onAppearanceChange: (theme: AppearanceTheme) => void;
  onNavigate: (page: "login" | "profile") => void;
};


type SettingsIconName =
  | "settings" | "user" | "heart" | "bell" | "globe"
  | "shield" | "sun" | "moon" | "monitor" | "info"
  | "lock";

function SettingsIcon({
  name,
  size = 19,
}: {
  name: SettingsIconName;
  size?: number;
}) {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true as const,
    focusable: false as const,
  };

  const drawings: Record<SettingsIconName, ReactNode> = {
    settings: <><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.7 1.7 0 0 0 .34 1.88l.06.06-1.7 2.94-.09-.02a1.7 1.7 0 0 0-1.72.5l-.06.07h-3.4l-.04-.09a1.7 1.7 0 0 0-1.42-1.03 1.7 1.7 0 0 0-1.42 1.03l-.04.09h-3.4l-.06-.07a1.7 1.7 0 0 0-1.72-.5l-.09.02-1.7-2.94.06-.06A1.7 1.7 0 0 0 3.6 15l-.09-.04v-3.4l.09-.04a1.7 1.7 0 0 0 1.03-1.42A1.7 1.7 0 0 0 3.6 8.68l-.09-.04V5.24l.09-.04a1.7 1.7 0 0 0 1.03-1.42l-.02-.09 2.94-1.7.06.06a1.7 1.7 0 0 0 1.88.34l.04-.09h3.4l.04.09a1.7 1.7 0 0 0 1.42 1.03 1.7 1.7 0 0 0 1.42-1.03l.04-.09h3.4l.06.07a1.7 1.7 0 0 0 1.72.5l.09-.02 1.7 2.94-.06.06A1.7 1.7 0 0 0 20.4 8.7l.09.04v3.4l-.09.04A1.7 1.7 0 0 0 19.4 15Z" transform="translate(1 1) scale(.92)" /></>,
    user: <><circle cx="12" cy="8" r="3.5" /><path d="M5 20a7 7 0 0 1 14 0" /></>,
    heart: <path d="M20.8 8.8c0 5.2-8.8 10.2-8.8 10.2S3.2 14 3.2 8.8A4.3 4.3 0 0 1 12 6.7a4.3 4.3 0 0 1 8.8 2.1Z" />,
    bell: <><path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9Z" /><path d="M10 21h4" /></>,
    globe: <><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18" /></>,
    shield: <><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" /><path d="m9 12 2 2 4-4" /></>,
    sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" /></>,
    moon: <path d="M20.5 15.5A8.5 8.5 0 0 1 8.5 3.5 8.5 8.5 0 1 0 20.5 15.5Z" />,
    monitor: <><rect x="3" y="4" width="18" height="13" rx="2" /><path d="M8 21h8m-4-4v4" /></>,
    info: <><circle cx="12" cy="12" r="9" /><path d="M12 11v5m0-8h.01" /></>,
    lock: <><rect x="4" y="10" width="16" height="11" rx="2" /><path d="M8 10V7a4 4 0 1 1 8 0v3m-4 5v2" /></>,
  };

  return <svg {...common}>{drawings[name]}</svg>;
}

type ToggleRowProps = {
  title: string;
  description: string;
  checked: boolean;
  onChange: (value: boolean) => void;
};

function ToggleRow({ title, description, checked, onChange }: ToggleRowProps) {
  return (
    <div className="settings-option-row">
      <div className="settings-option-info">
        <h3>{title}</h3>
        <p>{description}</p>
      </div>

      <label className="settings-switch">
        <input
          type="checkbox"
          checked={checked}
          onChange={(event) => onChange(event.target.checked)}
        />
        <span className="settings-switch-slider"></span>
      </label>
    </div>
  );
}

export default function SettingsPage({
  user,
  profileAvatar,
  accountInitials,
  favoriteDestinations,
  renderCard,
  personalizedContent,
  onPersonalizedContentChange,
  appearanceTheme,
  onAppearanceChange,
  onNavigate,
}: SettingsPageProps) {
  const { t, language, setLanguage } = useLanguage();
  const s = t.settings;

  const [category, setCategory] =
    useState<SettingsCategory>("Account & Profile");

  const [emailNotifications, setEmailNotifications] = usePersistedBoolean(
    "exploreid-email-notifications",
    true
  );
  const [recommendationNotifications, setRecommendationNotifications] =
    usePersistedBoolean("exploreid-recommendation-notifications", true);
  const [updateNotifications, setUpdateNotifications] = usePersistedBoolean(
    "exploreid-update-notifications",
    false
  );
  const [privateProfile, setPrivateProfile] = usePersistedBoolean(
    "exploreid-private-profile",
    true
  );
  const [activitySharing, setActivitySharing] = usePersistedBoolean(
    "exploreid-activity-sharing",
    false
  );

  const categories: { id: SettingsCategory; label: string; count?: number }[] =
    [
      { id: "Account & Profile", label: s.account },
      {
        id: "Favorites",
        label: s.favorites,
        count: favoriteDestinations.length,
      },
      { id: "Notifications", label: s.notifications },
      { id: "Language & Region", label: s.language },
      { id: "Privacy", label: s.privacy },
      { id: "Appearance", label: s.appearance },
      { id: "About", label: s.about },
    ];

  const appearanceOptions: {
    id: AppearanceTheme;
    icon: SettingsIconName;
    title: string;
    description: string;
  }[] = [
    { id: "light", icon: "sun", title: s.lightMode, description: s.lightModeDesc },
    { id: "dark", icon: "moon", title: s.darkMode, description: s.darkModeDesc },
    {
      id: "system",
      icon: "monitor",
      title: s.systemMode,
      description: s.systemModeDesc,
    },
  ];

  const profileName = getUserDisplayName(user);
  const hasFullName = Boolean(
    typeof user?.user_metadata?.full_name === "string" &&
      user.user_metadata.full_name
  );

  return (
    <section className="inner-page settings-page">
      <span className="eyebrow">{s.preferences}</span>

      <h1 className="page-title">{s.title}</h1>

      <p className="page-subtitle">{s.subtitle}</p>

      <div className="settings-layout">
        {/* SIDEBAR */}
        <aside className="settings-sidebar">
          <div className="settings-sidebar-heading">
            <span className="settings-sidebar-heading-icon"><SettingsIcon name="settings" size={20} /></span>
            <span>Settings</span>
          </div>

          <div className="settings-sidebar-group">
            <span className="settings-sidebar-label">ACCOUNT</span>
            {categories.slice(0, 2).map((item) => (
              <button
                key={item.id}
                type="button"
                className={`settings-category ${
                  category === item.id ? "active" : ""
                }`}
                aria-current={category === item.id ? "page" : undefined}
                onClick={() => setCategory(item.id)}
              >
                <span className="settings-category-icon">
                  <SettingsIcon name={item.id === "Account & Profile" ? "user" : "heart"} />
                </span>
                <span className="settings-category-label">{item.label}</span>
                {item.count !== undefined && (
                  <span className="settings-category-count">{item.count}</span>
                )}
              </button>
            ))}
          </div>

          <div className="settings-sidebar-group">
            <span className="settings-sidebar-label">PREFERENCES</span>
            {categories.slice(2, 6).map((item) => (
              <button
                key={item.id}
                type="button"
                className={`settings-category ${
                  category === item.id ? "active" : ""
                }`}
                aria-current={category === item.id ? "page" : undefined}
                onClick={() => setCategory(item.id)}
              >
                <span className="settings-category-icon">
                  <SettingsIcon name={
                    item.id === "Notifications" ? "bell" :
                    item.id === "Language & Region" ? "globe" :
                    item.id === "Privacy" ? "shield" : "sun"
                  } />
                </span>
                <span className="settings-category-label">{item.label}</span>
              </button>
            ))}
          </div>

          <div className="settings-sidebar-group">
            <span className="settings-sidebar-label">INFORMATION</span>
            {categories.slice(6).map((item) => (
              <button
                key={item.id}
                type="button"
                className={`settings-category ${
                  category === item.id ? "active" : ""
                }`}
                aria-current={category === item.id ? "page" : undefined}
                onClick={() => setCategory(item.id)}
              >
                <span className="settings-category-icon"><SettingsIcon name="info" /></span>
                <span className="settings-category-label">{item.label}</span>
              </button>
            ))}
          </div>
        </aside>

        {/* CONTENT */}
        <div className="settings-content">
          <div className="settings-content-heading">
            <div>
              <span className="settings-content-kicker">EXPLOREID PREFERENCES</span>
              <h2>{categories.find((item) => item.id === category)?.label}</h2>
              <p>Kelola preferensi dan pengalaman menjelajah ExploreID.</p>
            </div>
          </div>
          <div className="settings-content-body">
          {/* ACCOUNT & PROFILE */}
          {category === "Account & Profile" && (
            <div className="settings-account">
              {!user ? (
                <div className="settings-login-required">
                  <div className="settings-login-icon">
                    <SettingsIcon name="lock" size={26} />
                  </div>

                  <h2>{s.loginRequiredTitle}</h2>

                  <p>{s.loginRequiredDesc}</p>

                  <button
                    className="settings-login-button"
                    onClick={() => onNavigate("login")}
                  >
                    {s.loginNow}
                  </button>
                </div>
              ) : (
                <>
                  <h2>{s.profileInfo}</h2>

                  <p className="settings-description">{s.profileDesc}</p>

                  <div className="settings-profile-card">
                    <div className="settings-profile-avatar">
                      {profileAvatar ? (
                        <img src={profileAvatar} alt={t.nav.profilePhotoAlt} />
                      ) : (
                        accountInitials
                      )}
                    </div>

                    <div className="settings-profile-info">
                      <h3>{hasFullName ? profileName : s.defaultUserName}</h3>
                      <p>{user.email || s.noEmail}</p>
                    </div>
                  </div>

                  <div className="settings-info-row">
                    <span>{s.accountEmail}</span>
                    <strong>{user.email || "-"}</strong>
                  </div>

                  <div className="settings-info-row">
                    <span>{s.profileName}</span>
                    <strong>{hasFullName ? profileName : s.notSet}</strong>
                  </div>

                  <button
                    className="settings-edit-button"
                    onClick={() => onNavigate("profile")}
                  >
                    {s.manageProfile}
                  </button>
                </>
              )}
            </div>
          )}

          {/* FAVORITES */}
          {category === "Favorites" && (
            <div className="settings-favorites">
              <h2>{s.favorites}</h2>

              <p className="settings-description">{s.favoritesDesc}</p>

              {favoriteDestinations.length === 0 ? (
                <div className="settings-empty-favorites">
                  <span className="settings-empty-icon"><SettingsIcon name="heart" size={30} /></span>
                  <h3>{s.emptyFavorites}</h3>
                  <p>{s.emptyFavoritesDesc}</p>
                </div>
              ) : (
                <div className="destination-grid">
                  {favoriteDestinations.map((item) => renderCard(item))}
                </div>
              )}
            </div>
          )}

          {/* NOTIFICATIONS */}
          {category === "Notifications" && (
            <div className="settings-notifications">
              <h2>{s.notificationTitle}</h2>

              <p className="settings-description">{s.notificationDesc}</p>

              <ToggleRow
                title={s.email}
                description={s.emailDesc}
                checked={emailNotifications}
                onChange={setEmailNotifications}
              />

              <ToggleRow
                title={s.recommendations}
                description={s.recommendationsDesc}
                checked={recommendationNotifications}
                onChange={setRecommendationNotifications}
              />

              <ToggleRow
                title={s.updates}
                description={s.updatesDesc}
                checked={updateNotifications}
                onChange={setUpdateNotifications}
              />
            </div>
          )}

          {/* LANGUAGE */}
          {category === "Language & Region" && (
            <div className="settings-language">
              <h2>{s.languageTitle}</h2>

              <p className="settings-description">{s.languageDesc}</p>

              <div className="settings-field">
                <label htmlFor="settings-language">{s.displayLanguage}</label>

                <select
                  id="settings-language"
                  value={language}
                  onChange={(event) =>
                    setLanguage(event.target.value as Language)
                  }
                >
                  <option value="English">English</option>
                  <option value="Indonesia">Bahasa Indonesia</option>
                </select>
              </div>
            </div>
          )}

          {/* PRIVACY */}
          {category === "Privacy" && (
            <div className="settings-privacy">
              <h2>{s.privacyTitle}</h2>

              <p className="settings-description">{s.privacyDesc}</p>

              <ToggleRow
                title={s.privateProfile}
                description={s.privateProfileDesc}
                checked={privateProfile}
                onChange={setPrivateProfile}
              />

              <ToggleRow
                title={s.activitySharing}
                description={s.activitySharingDesc}
                checked={activitySharing}
                onChange={setActivitySharing}
              />

              <ToggleRow
                title={s.personalized}
                description={s.personalizedDesc}
                checked={personalizedContent}
                onChange={onPersonalizedContentChange}
              />

              <p className="settings-description">{s.privacyNote}</p>
            </div>
          )}

          {/* APPEARANCE */}
          {category === "Appearance" && (
            <div className="settings-appearance">
              <h2>{s.appearanceTitle}</h2>

              <p className="settings-description">{s.appearanceDesc}</p>

              <div className="appearance-options">
                {appearanceOptions.map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    className={`appearance-choice ${
                      appearanceTheme === option.id ? "active" : ""
                    }`}
                    aria-pressed={appearanceTheme === option.id}
                    onClick={() => onAppearanceChange(option.id)}
                  >
                    <span className="appearance-choice-icon">
                      <SettingsIcon name={option.icon} size={22} />
                    </span>

                    <span className="appearance-choice-text">
                      <strong>{option.title}</strong>
                      <small>{option.description}</small>
                    </span>

                    {appearanceTheme === option.id && (
                      <span className="appearance-check">✓</span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* ABOUT */}
          {category === "About" && (
            <div className="settings-about">
              <h2>{s.aboutTitle}</h2>

              <p className="settings-description">{s.aboutDesc}</p>

              <div className="settings-info-row">
                <span>{s.version}</span>
                <strong>1.0.0</strong>
              </div>

              <div className="settings-info-row">
                <span>ExploreID</span>
                <strong>Indonesia</strong>
              </div>

              <p className="settings-description">{s.madeFor}</p>
            </div>
          )}
          </div>
        </div>
      </div>
    </section>
  );
}
