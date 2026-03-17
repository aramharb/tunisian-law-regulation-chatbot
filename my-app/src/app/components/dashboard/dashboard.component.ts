import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

interface DashboardFeature {
  icon: string;
  title: string;
  description: string;
  route: string;
  status: 'active' | 'coming-soon';
}

@Component({
  selector: 'app-dashboard',
  imports: [RouterLink],
  template: `
    <div class="dashboard">
      <div class="dashboard-hero">
        <h1>لوحة التحكم</h1>
        <p class="hero-sub">وصول مركزي للأدوات والموارد القانونية</p>
      </div>

      <div class="stats-row">
        @for (stat of stats; track stat.label) {
          <div class="stat-card">
            <span class="stat-icon">{{ stat.icon }}</span>
            <div class="stat-info">
              <span class="stat-value">{{ stat.value }}</span>
              <span class="stat-label">{{ stat.label }}</span>
            </div>
          </div>
        }
      </div>

      <h2 class="section-title">الخدمات المتاحة</h2>
      <div class="features-grid">
        @for (feature of features; track feature.title) {
          <div class="feature-card" [class.coming-soon]="feature.status === 'coming-soon'">
            <div class="feature-icon">{{ feature.icon }}</div>
            <h3>{{ feature.title }}</h3>
            <p>{{ feature.description }}</p>
            @if (feature.status === 'active') {
              <a [routerLink]="feature.route" class="feature-link">الوصول ←</a>
            } @else {
              <span class="badge-soon">قريباً</span>
            }
          </div>
        }
      </div>

      <div class="recent-section">
        <h2 class="section-title">التنبيهات الأخيرة</h2>
        <div class="alerts-list">
          @for (alert of alerts; track alert.title) {
            <div class="alert-item" [class]="'alert-' + alert.type">
              <span class="alert-dot"></span>
              <div class="alert-content">
                <strong>{{ alert.title }}</strong>
                <span class="alert-time">{{ alert.time }}</span>
              </div>
            </div>
          }
        </div>
      </div>
    </div>
  `,
  styles: [`
    .dashboard { padding: 2rem; max-width: 1200px; margin: 0 auto; }

    .dashboard-hero {
      text-align: center; padding: 2.5rem 1rem; margin-bottom: 2rem;
      background: linear-gradient(135deg, #1e3a5f 0%, #2b6cb0 100%);
      border-radius: 16px;
    }
    .dashboard-hero h1 { color: #ffffff; font-size: 2rem; margin: 0; }
    .hero-sub { color: rgba(255,255,255,0.7); margin-top: .5rem; font-size: 1rem; }

    .stats-row {
      display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 1rem; margin-bottom: 2.5rem;
    }
    .stat-card {
      background: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px;
      padding: 1.25rem; display: flex; align-items: center; gap: 1rem;
    }
    .stat-icon { font-size: 2rem; }
    .stat-value { display: block; font-size: 1.5rem; font-weight: 700; color: #1a202c; }
    .stat-label { color: #718096; font-size: .8rem; text-transform: uppercase; letter-spacing: .5px; }

    .section-title { color: #1a202c; font-size: 1.15rem; margin-bottom: 1rem; }

    .features-grid {
      display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
      gap: 1.25rem; margin-bottom: 2.5rem;
    }
    .feature-card {
      background: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px;
      padding: 1.5rem; transition: transform .2s, border-color .2s, box-shadow .2s;
    }
    .feature-card:hover { transform: translateY(-3px); border-color: #3182ce; box-shadow: 0 4px 12px rgba(0,0,0,0.08); }
    .feature-card.coming-soon { opacity: .6; }
    .feature-card.coming-soon:hover { transform: none; border-color: #e2e8f0; box-shadow: none; }
    .feature-icon { font-size: 2rem; margin-bottom: .75rem; }
    .feature-card h3 { color: #1a202c; margin: 0 0 .5rem; font-size: 1.05rem; }
    .feature-card p { color: #718096; font-size: .85rem; line-height: 1.5; margin: 0 0 1rem; }
    .feature-link {
      color: #2b6cb0; text-decoration: none; font-size: .85rem;
      font-weight: 600; transition: color .2s;
    }
    .feature-link:hover { color: #3182ce; }
    .badge-soon {
      display: inline-block; background: #fefcbf; color: #975a16;
      padding: .25rem .65rem; border-radius: 20px; font-size: .75rem; font-weight: 600;
    }

    .alerts-list { display: flex; flex-direction: column; gap: .75rem; }
    .alert-item {
      display: flex; align-items: center; gap: .75rem;
      background: #ffffff; border: 1px solid #e2e8f0; border-radius: 10px;
      padding: 1rem 1.25rem;
    }
    .alert-dot {
      width: 10px; height: 10px; border-radius: 50%; flex-shrink: 0;
    }
    .alert-info .alert-dot { background: #3182ce; }
    .alert-warning .alert-dot { background: #dd6b20; }
    .alert-critical .alert-dot { background: #e53e3e; }
    .alert-content { display: flex; flex-direction: column; }
    .alert-content strong { color: #2d3748; font-size: .9rem; }
    .alert-time { color: #a0aec0; font-size: .78rem; margin-top: .15rem; }
  `]
})
export class DashboardComponent {
  stats = [
    { icon: '📋', value: '142', label: 'قضايا نشطة' },
    { icon: '⚖️', value: '38', label: 'بانتظار المراجعة' },
    { icon: '✅', value: '1,204', label: 'تم الحل' },
    { icon: '👤', value: '56', label: 'الموظفون' },
  ];

  features: DashboardFeature[] = [
    {
      icon: '🤖',
      title: 'المساعد القانوني',
      description: 'اطرح أسئلة حول القوانين ومواد قانون العقوبات والإجراءات القانونية. احصل على إرشادات قانونية فورية.',
      route: '/chatbot',
      status: 'active',
    },
    {
      icon: '📖',
      title: 'مرجع القوانين',
      description: 'تصفح قانون العقوبات الكامل مع مواد قابلة للبحث وملاحظات توضيحية.',
      route: '/laws',
      status: 'active',
    },
    {
      icon: '👥',
      title: 'فريق العمل',
      description: 'متابعة حالة تواجد وتوفر الموظفين لمعرفة من هو متاح أو في إجازة.',
      route: '/personnel',
      status: 'active',
    },
    {
      icon: '📁',
      title: 'إدارة القضايا',
      description: 'تتبع وإدارة القضايا القانونية والجلسات والإجراءات التأديبية في مكان واحد.',
      route: '/cases',
      status: 'coming-soon',
    },
    {
      icon: '📝',
      title: 'إنشاء المستندات',
      description: 'إنشاء مستندات قانونية ومذكرات ومراسلات رسمية باستخدام قوالب قانونية معتمدة.',
      route: '/documents',
      status: 'coming-soon',
    },
    {
      icon: '📊',
      title: 'التحليلات والتقارير',
      description: 'عرض التحليل الإحصائي للإجراءات القانونية والاتجاهات ومقاييس الامتثال عبر الأقسام.',
      route: '/analytics',
      status: 'coming-soon',
    },
    {
      icon: '🔔',
      title: 'الإشعارات',
      description: 'ابقَ على اطلاع بمواعيد القضايا وجداول الجلسات والإعلانات القانونية المهمة.',
      route: '/notifications',
      status: 'coming-soon',
    },
  ];

  alerts = [
    { type: 'critical', title: 'جلسة محكمة محددة — القضية رقم 2026-0087', time: 'منذ ساعتين' },
    { type: 'warning', title: 'اقتراب موعد مراجعة المادة 92 من القانون', time: 'منذ 5 ساعات' },
    { type: 'info', title: 'نشر مذكرة استشارية قانونية جديدة من المكتب القانوني', time: 'منذ يوم' },
  ];
}
