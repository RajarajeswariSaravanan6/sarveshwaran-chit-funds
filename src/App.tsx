import { useState, useEffect } from 'react';
import {
  Announcement,
  ChatMessage,
  ChitGroup,
  ChitMember,
  ChitScheduleRow,
  CustomGroupRequest,
  GroupPermissions,
  Language,
  PaymentFrequency,
  UserProfile,
  UserRole,
  WorkspaceView,
} from './types/chit';
import {
  DEFAULT_ADMIN_USER,
  DEFAULT_CLIENT_USER,
  INITIAL_ANNOUNCEMENTS,
  INITIAL_CHIT_GROUPS,
  INITIAL_REQUESTS,
} from './data/seedData';
import { LandingPage } from './components/LandingPage';
import { AuthPage } from './components/AuthPage';
import { Navbar } from './components/Navbar';
import { CirclesHub } from './components/CirclesHub';
import { CircleWorkspace } from './components/CircleWorkspace';
import { AdminConsoleView } from './components/AdminConsoleView';
import { CreateGroupModal } from './components/CreateGroupModal';
import { ProfileSettingsModal } from './components/ProfileSettingsModal';
import { VoiceAssistant } from './components/VoiceAssistant';
import { OfflineIndicator } from './components/PWAInstallButton';
import { buildLinearSchedule, formatINR, getCurrentTimeLabel } from './utils/formatters';

const STORAGE_KEY = 'sarveswaran_chit_fintech_v3';

interface PersistedState {
  groups: ChitGroup[];
  announcements: Announcement[];
  requests: CustomGroupRequest[];
  lang: Language;
}

function loadState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      if (parsed.groups && parsed.groups.length > 0 && parsed.groups[0].permissions) {
        return {
          groups: parsed.groups,
          announcements: parsed.announcements || INITIAL_ANNOUNCEMENTS,
          requests: parsed.requests || INITIAL_REQUESTS,
          lang: parsed.lang || 'en',
        };
      }
    }
  } catch {
    // ignore storage errors
  }
  return {
    groups: INITIAL_CHIT_GROUPS,
    announcements: INITIAL_ANNOUNCEMENTS,
    requests: INITIAL_REQUESTS,
    lang: 'en',
  };
}

export default function App() {
  const initial = loadState();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [lang, setLang] = useState<Language>(initial.lang);
  const [groups, setGroups] = useState<ChitGroup[]>(initial.groups);
  const [announcements, setAnnouncements] = useState<Announcement[]>(initial.announcements);
  const [requests, setRequests] = useState<CustomGroupRequest[]>(initial.requests);

  const [workspaceView, setWorkspaceView] = useState<WorkspaceView>('my-circles');
  const [activeCircleId, setActiveCircleId] = useState<string | null>(null);

  const [createOpen, setCreateOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'signin' | 'signup'>('signin');
  const [openPaySignal, setOpenPaySignal] = useState(0);
  const [openScheduleSignal, setOpenScheduleSignal] = useState(0);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    try {
      const data: PersistedState = { groups, announcements, requests, lang };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // ignore storage errors
    }
  }, [groups, announcements, requests, lang]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2800);
  };

  const handleSwitchRole = (role: UserRole) => {
    if (!user) return;
    setUser({
      ...(role === 'admin' ? DEFAULT_ADMIN_USER : DEFAULT_CLIENT_USER),
      paymentFrequency: user.paymentFrequency,
    });
    if (role === 'client' && workspaceView === 'admin-console') {
      setWorkspaceView('my-circles');
    }
    showToast(`Switched to ${role === 'admin' ? 'Admin' : 'Client'} View`);
  };

  const handleCreateCircleSubmit = (payload: {
    groupName: string;
    icon: string;
    targetAmount: number;
    durationMonths: number;
    frequency: PaymentFrequency;
    notes: string;
  }) => {
    if (!user) return;
    if (user.role === 'admin') {
      const code = `SCF-${Math.round(payload.targetAmount / 1000)}`;
      const newId = `circle-${Date.now()}`;
      const newGroup: ChitGroup = {
        id: newId,
        code,
        icon: payload.icon,
        avatarBg: '#047857',
        nameEn: payload.groupName,
        nameTa: payload.groupName,
        descriptionEn: payload.notes || `${payload.durationMonths}-month transparent ${formatINR(payload.targetAmount)} chit circle.`,
        descriptionTa: payload.notes || `${payload.durationMonths} மாத ${formatINR(payload.targetAmount)} சீட்டு வட்டம்.`,
        slabAmount: payload.targetAmount,
        durationMonths: payload.durationMonths,
        currentMonth: 1,
        maxMembers: payload.durationMonths,
        defaultFrequency: payload.frequency,
        joinedByClient: false,
        startDate: 'Today',
        inviteCode: `${code}-${Math.floor(100 + Math.random() * 900)}`,
        unreadCount: 0,
        muted: false,
        permissions: {
          sendMessages: 'all',
          editSettings: 'admins',
          approveNewMembers: true,
        },
        schedule: buildLinearSchedule(payload.targetAmount, payload.durationMonths),
        members: [
          {
            id: `adm-${Date.now()}`,
            name: user.name,
            phone: user.phone,
            joinedAt: 'Today',
            frequency: payload.frequency,
            status: 'paid',
            paidAmount: 0,
            isAdmin: true,
            isPrimaryAdmin: true,
          },
        ],
        messages: [
          {
            id: `sys-${Date.now()}`,
            senderName: 'System',
            senderRole: 'system',
            type: 'system',
            text: `${user.name} launched ${payload.groupName}`,
            timestamp: getCurrentTimeLabel(),
          },
        ],
      };
      setGroups((prev) => [newGroup, ...prev]);
      setActiveCircleId(newId);
      showToast('New circle created and active!');
    } else {
      const req: CustomGroupRequest = {
        id: `req-${Date.now()}`,
        groupName: payload.groupName,
        icon: payload.icon,
        requestedBy: user.name,
        phone: user.phone,
        targetAmount: payload.targetAmount,
        durationMonths: payload.durationMonths,
        frequency: payload.frequency,
        notes: payload.notes,
        submittedAt: 'Today',
        status: 'pending',
      };
      setRequests((prev) => [req, ...prev]);
      showToast('Circle request submitted for Admin approval.');
    }
  };

  const handleJoinCircle = (groupId: string) => {
    const activeUser = user || DEFAULT_CLIENT_USER;
    setGroups((prev) =>
      prev.map((g) => {
        if (g.id !== groupId) return g;
        const exists = g.members.some(
          (m) => m.name.toLowerCase() === activeUser.name.toLowerCase()
        );
        return {
          ...g,
          joinedByClient: true,
          members: exists
            ? g.members
            : [
                ...g.members,
                {
                  id: `mem-${Date.now()}`,
                  name: activeUser.name,
                  phone: activeUser.phone,
                  joinedAt: 'Today',
                  frequency: activeUser.paymentFrequency,
                  status: 'pending',
                  paidAmount: 0,
                  isAdmin: false,
                },
              ],
          messages: [
            ...g.messages,
            {
              id: `sys-${Date.now()}`,
              senderName: 'System',
              senderRole: 'system',
              type: 'system',
              text: `${activeUser.name} joined the circle via invite ${g.inviteCode}`,
              timestamp: getCurrentTimeLabel(),
            },
          ],
        };
      })
    );
    setActiveCircleId(groupId);
    showToast('Joined chit circle!');
  };

  const handlePayInstallment = (
    groupId: string,
    amount: number,
    frequency: PaymentFrequency,
    receiptRef: string,
    receiptImage?: string
  ) => {
    const activeUser = user || DEFAULT_CLIENT_USER;
    setGroups((prev) =>
      prev.map((g) => {
        if (g.id !== groupId) return g;
        return {
          ...g,
          members: g.members.map((m) =>
            m.name.toLowerCase() === activeUser.name.toLowerCase() || m.phone === activeUser.phone
              ? { ...m, status: 'paid', paidAmount: m.paidAmount + amount, lastPaidDate: 'Today' }
              : m
          ),
          messages: [
            ...g.messages,
            {
              id: `pay-${Date.now()}`,
              senderName: activeUser.name,
              senderRole: activeUser.role,
              type: 'payment',
              text: receiptImage
                ? `Uploaded UPI receipt for Month ${g.currentMonth} (${frequency}).`
                : `Month ${g.currentMonth} installment settled (${frequency}).`,
              amount,
              frequency,
              receiptRef,
              receiptImage,
              month: g.currentMonth,
              timestamp: getCurrentTimeLabel(),
              read: true,
            },
          ],
        };
      })
    );
    showToast('Payment verified & receipt generated.');
  };

  const handlePostFeed = (
    groupId: string,
    payload: Omit<ChatMessage, 'id' | 'timestamp'>
  ) => {
    setGroups((prev) =>
      prev.map((g) =>
        g.id !== groupId
          ? g
          : {
              ...g,
              messages: [
                ...g.messages,
                {
                  ...payload,
                  id: `post-${Date.now()}`,
                  timestamp: getCurrentTimeLabel(),
                  replies: [],
                  reactions: {},
                },
              ],
            }
      )
    );
  };

  const handleReplyFeed = (groupId: string, messageId: string, text: string) => {
    if (!user) return;
    setGroups((prev) =>
      prev.map((g) =>
        g.id !== groupId
          ? g
          : {
              ...g,
              messages: g.messages.map((m) =>
                m.id !== messageId
                  ? m
                  : {
                      ...m,
                      replies: [
                        ...(m.replies || []),
                        {
                          id: `rep-${Date.now()}`,
                          senderName: user.name,
                          senderRole: user.role,
                          text,
                          timestamp: getCurrentTimeLabel(),
                        },
                      ],
                    }
              ),
            }
      )
    );
  };

  const handleReactFeed = (groupId: string, messageId: string, emoji: string) => {
    setGroups((prev) =>
      prev.map((g) =>
        g.id !== groupId
          ? g
          : {
              ...g,
              messages: g.messages.map((m) => {
                if (m.id !== messageId) return m;
                const current = m.reactions || {};
                return {
                  ...m,
                  reactions: { ...current, [emoji]: (current[emoji] || 0) + 1 },
                };
              }),
            }
      )
    );
  };

  const handleMessageAction = (
    groupId: string,
    messageId: string,
    action: 'pin' | 'delete-me' | 'delete-everyone'
  ) => {
    setGroups((prev) =>
      prev.map((g) => {
        if (g.id !== groupId) return g;
        return {
          ...g,
          messages: g.messages.map((m) => {
            if (action === 'pin') {
              return m.id === messageId
                ? { ...m, pinned: !m.pinned }
                : { ...m, pinned: false };
            }
            if (m.id !== messageId) return m;
            if (action === 'delete-me') return { ...m, hiddenForMe: true };
            return { ...m, deletedForEveryone: true, pinned: false };
          }),
        };
      })
    );
  };

  const handleUpdateGroupMeta = (groupId: string, updates: Partial<ChitGroup>) => {
    setGroups((prev) =>
      prev.map((g) => (g.id === groupId ? { ...g, ...updates } : g))
    );
    showToast('Circle details saved.');
  };

  const handleUpdatePermissions = (groupId: string, permissions: GroupPermissions) => {
    setGroups((prev) =>
      prev.map((g) =>
        g.id !== groupId
          ? g
          : {
              ...g,
              permissions,
              messages: [
                ...g.messages,
                {
                  id: `perm-${Date.now()}`,
                  senderName: 'System',
                  senderRole: 'system',
                  type: 'system',
                  text:
                    permissions.sendMessages === 'admins'
                      ? 'Feed posting restricted to Circle Admins only'
                      : 'All circle members can now post in the feed',
                  timestamp: getCurrentTimeLabel(),
                },
              ],
            }
      )
    );
  };

  const handleUpdateScheduleRow = (
    groupId: string,
    month: number,
    updates: Partial<ChitScheduleRow>
  ) => {
    setGroups((prev) =>
      prev.map((g) =>
        g.id !== groupId
          ? g
          : {
              ...g,
              schedule: g.schedule.map((r) => (r.month === month ? { ...r, ...updates } : r)),
            }
      )
    );
    showToast('Schedule updated.');
  };

  const handleAddMember = (groupId: string, name: string, phone: string) => {
    setGroups((prev) =>
      prev.map((g) =>
        g.id !== groupId
          ? g
          : {
              ...g,
              members: [
                ...g.members,
                {
                  id: `m-${Date.now()}`,
                  name,
                  phone,
                  joinedAt: 'Today',
                  frequency: g.defaultFrequency,
                  status: 'pending',
                  paidAmount: 0,
                  isAdmin: false,
                },
              ],
              messages: [
                ...g.messages,
                {
                  id: `sys-${Date.now()}`,
                  senderName: 'System',
                  senderRole: 'system',
                  type: 'system',
                  text: `Admin added ${name} to the circle`,
                  timestamp: getCurrentTimeLabel(),
                },
              ],
            }
      )
    );
    showToast(`Added ${name}.`);
  };

  const handleMemberAction = (
    groupId: string,
    member: ChitMember,
    action: 'toggle-admin' | 'mark-paid' | 'mark-pending' | 'assign-winner' | 'remove'
  ) => {
    setGroups((prev) =>
      prev.map((g) => {
        if (g.id !== groupId) return g;
        if (action === 'toggle-admin') {
          return {
            ...g,
            members: g.members.map((m) =>
              m.id === member.id ? { ...m, isAdmin: !m.isAdmin } : m
            ),
            messages: [
              ...g.messages,
              {
                id: `sys-${Date.now()}`,
                senderName: 'System',
                senderRole: 'system',
                type: 'system',
                text: member.isAdmin
                  ? `${member.name} dismissed as Co-Admin`
                  : `${member.name} promoted to Co-Admin`,
                timestamp: getCurrentTimeLabel(),
              },
            ],
          };
        }
        if (action === 'mark-paid' || action === 'mark-pending') {
          return {
            ...g,
            members: g.members.map((m) =>
              m.id === member.id
                ? { ...m, status: action === 'mark-paid' ? 'paid' : 'pending' }
                : m
            ),
          };
        }
        if (action === 'assign-winner') {
          const activeRow = g.schedule.find((r) => r.month === g.currentMonth) || g.schedule[0];
          return {
            ...g,
            schedule: g.schedule.map((r) =>
              r.month === g.currentMonth ? { ...r, winner: member.name } : r
            ),
            messages: [
              ...g.messages,
              {
                id: `win-${Date.now()}`,
                senderName: 'Sarveswaran N.',
                senderRole: 'admin',
                type: 'winner',
                text: `Month ${g.currentMonth} payout will be credited via direct bank transfer.`,
                winnerName: member.name,
                payoutAmount: activeRow.payout || g.slabAmount,
                month: g.currentMonth,
                timestamp: getCurrentTimeLabel(),
                read: true,
              },
            ],
          };
        }
        return {
          ...g,
          members: g.members.filter((m) => m.id !== member.id),
          messages: [
            ...g.messages,
            {
              id: `rem-${Date.now()}`,
              senderName: 'System',
              senderRole: 'system',
              type: 'system',
              text: `Admin removed ${member.name} from the circle`,
              timestamp: getCurrentTimeLabel(),
            },
          ],
        };
      })
    );
    showToast('Member updated.');
  };

  const handleLeaveCircle = (groupId: string) => {
    if (!user) return;
    setGroups((prev) =>
      prev.map((g) =>
        g.id !== groupId
          ? g
          : {
              ...g,
              joinedByClient: false,
              members: g.members.filter((m) => m.name.toLowerCase() !== user.name.toLowerCase()),
            }
      )
    );
    showToast('Left circle.');
  };

  const handleDeleteCircle = (groupId: string) => {
    setGroups((prev) => prev.filter((g) => g.id !== groupId));
    setActiveCircleId(null);
    showToast('Circle deleted.');
  };

  const handleApproveRequest = (requestId: string) => {
    const req = requests.find((r) => r.id === requestId);
    if (!req) return;
    setRequests((prev) =>
      prev.map((r) => (r.id === requestId ? { ...r, status: 'approved' } : r))
    );
    const code = `SCF-${Math.round(req.targetAmount / 1000)}`;
    const newGroup: ChitGroup = {
      id: `circle-approved-${Date.now()}`,
      code,
      icon: req.icon || '💰',
      avatarBg: '#00B386',
      nameEn: req.groupName,
      nameTa: req.groupName,
      descriptionEn: req.notes || `${req.durationMonths}-month approved community chit circle.`,
      descriptionTa: req.notes || `${req.durationMonths} மாத சீட்டு வட்டம்.`,
      slabAmount: req.targetAmount,
      durationMonths: req.durationMonths,
      currentMonth: 1,
      maxMembers: req.durationMonths,
      defaultFrequency: req.frequency,
      joinedByClient: true,
      startDate: 'Today',
      inviteCode: `${code}-NEW`,
      unreadCount: 0,
      muted: false,
      permissions: {
        sendMessages: 'all',
        editSettings: 'admins',
        approveNewMembers: true,
      },
      schedule: buildLinearSchedule(req.targetAmount, req.durationMonths),
      members: [
        {
          id: `adm-${Date.now()}`,
          name: 'Sarveswaran N.',
          phone: DEFAULT_ADMIN_USER.phone,
          joinedAt: 'Today',
          frequency: 'monthly',
          status: 'paid',
          paidAmount: 0,
          isAdmin: true,
          isPrimaryAdmin: true,
        },
        {
          id: `mem-${Date.now()}`,
          name: req.requestedBy,
          phone: req.phone,
          joinedAt: 'Today',
          frequency: req.frequency,
          status: 'pending',
          paidAmount: 0,
          isAdmin: false,
        },
      ],
      messages: [
        {
          id: `sys-${Date.now()}`,
          senderName: 'System',
          senderRole: 'system',
          type: 'system',
          text: `Admin approved and launched ${req.groupName}`,
          timestamp: getCurrentTimeLabel(),
        },
      ],
    };
    setGroups((prev) => [newGroup, ...prev]);
    showToast('Circle approved and published!');
  };

  const handleRejectRequest = (requestId: string) => {
    setRequests((prev) =>
      prev.map((r) => (r.id === requestId ? { ...r, status: 'rejected' } : r))
    );
    showToast('Request rejected.');
  };

  const handleAddAnnouncement = (payload: {
    titleEn: string;
    titleTa: string;
    bodyEn: string;
    bodyTa: string;
    groupRef: string;
    pinned: boolean;
  }) => {
    setAnnouncements((prev) => [
      {
        id: `ann-${Date.now()}`,
        ...payload,
        createdAt: 'Today',
        author: user?.name || 'Sarveswaran N.',
      },
      ...prev,
    ]);
    showToast('Announcement published.');
  };

  const handleDeleteAnnouncement = (id: string) => {
    setAnnouncements((prev) => prev.filter((a) => a.id !== id));
  };

  const activeCircle = activeCircleId ? groups.find((g) => g.id === activeCircleId) || null : null;
  const pendingRequestCount = requests.filter((r) => r.status === 'pending').length;

  if (!user) {
    return (
      <>
        <LandingPage
          lang={lang}
          groups={groups}
          announcements={announcements}
          onToggleLang={() => setLang((p) => (p === 'en' ? 'ta' : 'en'))}
          onOpenAuth={(mode = 'signin') => {
            setAuthModalMode(mode);
            setAuthModalOpen(true);
          }}
        />
        {authModalOpen && (
          <AuthPage
            isOpen={authModalOpen}
            lang={lang}
            initialMode={authModalMode}
            onClose={() => setAuthModalOpen(false)}
            onAuthenticated={(u) => {
              setUser(u);
              setAuthModalOpen(false);
              setWorkspaceView('my-circles');
              setActiveCircleId(null);
            }}
          />
        )}
        <OfflineIndicator />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-slate-900 pb-24">
      <Navbar
        user={user}
        lang={lang}
        workspaceView={workspaceView}
        pendingRequestCount={pendingRequestCount}
        onChangeWorkspace={(view) => {
          setActiveCircleId(null);
          setWorkspaceView(view);
        }}
        onToggleLang={() => setLang((p) => (p === 'en' ? 'ta' : 'en'))}
        onUpdateFrequency={(freq) => {
          setUser({ ...user, paymentFrequency: freq });
          showToast(`Payment preference set to ${freq}.`);
        }}
        onSwitchRole={handleSwitchRole}
        onOpenSettings={() => setSettingsOpen(true)}
        onLogout={() => {
          setActiveCircleId(null);
          setAuthModalOpen(false);
          setUser(null);
        }}
      />

      <main>
        {workspaceView === 'admin-console' && user.role === 'admin' ? (
          <AdminConsoleView
            lang={lang}
            groups={groups}
            requests={requests}
            onApproveRequest={handleApproveRequest}
            onRejectRequest={handleRejectRequest}
            onOpenGroupChat={(id) => {
              setActiveCircleId(id);
              setWorkspaceView('my-circles');
            }}
          />
        ) : activeCircle ? (
          <CircleWorkspace
            group={activeCircle}
            user={user}
            lang={lang}
            openPaySignal={openPaySignal}
            openScheduleSignal={openScheduleSignal}
            onBack={() => setActiveCircleId(null)}
            onJoinCircle={handleJoinCircle}
            onPayInstallment={handlePayInstallment}
            onPostFeed={handlePostFeed}
            onReplyFeed={handleReplyFeed}
            onReactFeed={handleReactFeed}
            onMessageAction={handleMessageAction}
            onUpdateGroupMeta={handleUpdateGroupMeta}
            onUpdatePermissions={handleUpdatePermissions}
            onUpdateScheduleRow={handleUpdateScheduleRow}
            onAddMember={handleAddMember}
            onMemberAction={handleMemberAction}
            onLeaveCircle={handleLeaveCircle}
            onDeleteCircle={handleDeleteCircle}
          />
        ) : (
          <CirclesHub
            user={user}
            lang={lang}
            mode={workspaceView === 'explore' ? 'explore' : 'my-circles'}
            groups={groups}
            announcements={announcements}
            onOpenCircle={(id) => setActiveCircleId(id)}
            onJoinCircle={handleJoinCircle}
            onCreateNewCircle={() => setCreateOpen(true)}
            onAddAnnouncement={handleAddAnnouncement}
            onDeleteAnnouncement={handleDeleteAnnouncement}
          />
        )}
      </main>

      {createOpen && (
        <CreateGroupModal
          lang={lang}
          role={user.role}
          defaultFrequency={user.paymentFrequency}
          onSubmit={handleCreateCircleSubmit}
          onClose={() => setCreateOpen(false)}
        />
      )}

      {settingsOpen && (
        <ProfileSettingsModal
          user={user}
          lang={lang}
          onSave={(updates) => {
            setUser({ ...user, ...updates });
            showToast('Profile & KYC updated.');
          }}
          onClose={() => setSettingsOpen(false)}
        />
      )}

      <VoiceAssistant
        groups={groups}
        onNavigateSlab={(id) => {
          setWorkspaceView('my-circles');
          setActiveCircleId(id);
          setOpenScheduleSignal((n) => n + 1);
        }}
        onJoinGroup={handleJoinCircle}
        onOpenMyChits={() => {
          setWorkspaceView('my-circles');
          setActiveCircleId(null);
        }}
        onOpenAnnouncements={() => {
          setWorkspaceView('my-circles');
          setActiveCircleId(null);
        }}
        onTriggerPayInstallment={() => {
          const firstJoined = groups.find((g) => g.joinedByClient) || groups[0];
          if (firstJoined) {
            setWorkspaceView('my-circles');
            setActiveCircleId(firstJoined.id);
            setOpenPaySignal((n) => n + 1);
          }
        }}
        onTriggerCreateGroup={() => setCreateOpen(true)}
      />

      <OfflineIndicator />

      {toast && (
        <div className="no-print fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-5 py-2.5 bg-slate-900 text-white text-xs font-semibold rounded-full shadow-lg animate-fade-slide-up">
          {toast}
        </div>
      )}
    </div>
  );
}
