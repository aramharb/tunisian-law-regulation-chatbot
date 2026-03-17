import { Component, signal, ElementRef, viewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { LlmService } from '../../services/llm.service';

interface ChatMessage {
  role: 'user' | 'bot';
  content: string;
  timestamp: Date;
}

const LEGAL_RESPONSES: Record<string, string> = {
  'article 15': `**المادة 15 — العقوبة غير القضائية (NJP)**\n\nتتيح المادة 15 من قانون القضاء العسكري الموحد (UCMJ) للقادة فرض إجراءات تأديبية دون محكمة عسكرية. النقاط الرئيسية:\n\n• يمكن لأي ضابط قائد فرضها\n• يحق للمتهم رفضها والمطالبة بمحاكمة عسكرية (باستثناء الحالات على متن سفينة)\n• تشمل العقوبات المحتملة: خفض الرتبة، اقتطاع من الراتب، مهام إضافية، تقييد، وحجز إصلاحي\n• يجب أن تكون العقوبة متناسبة مع المخالفة ورتبة المتهم\n• يمكن للفرد الاستئناف خلال 5 أيام من فرض العقوبة`,

  'article 92': `**المادة 92 — عدم إطاعة أمر أو لائحة**\n\nتغطي هذه المادة ثلاث مخالفات:\n\n1. **مخالفة أمر أو لائحة عامة** — يجب العلم بوجود الأمر\n2. **عدم إطاعة أمر قانوني** — يجب أن يكون الأمر محددًا وموجَّهًا للفرد\n3. **الإهمال في أداء الواجب** — إخفاق متعمد أو بسبب الإهمال في تنفيذ الواجبات\n\nقد تشمل العقوبة القصوى التسريح المخزي، ومصادرة كامل الراتب، والسجن لمدة سنتين (في حالة الإهمال المتعمد).`,

  'article 134': `**المادة 134 — المادة العامة**\n\nوهي المادة الشاملة التي تغطي ثلاثة أنواع من المخالفات:\n\n1. أفعال أو إهمال يضر بالنظام والانضباط العام\n2. سلوك من شأنه الإساءة إلى سمعة القوات المسلحة\n3. جرائم ومخالفات غير معاقب عليها بالإعدام (جرائم فيدرالية)\n\nمن التهم الشائعة بموجب المادة 134: الزنا، السكر والسلوك غير المنضبط، العلاقات غير اللائقة بين الرتب، والألفاظ البذيئة.`,

  'court martial': `**نظرة عامة على المحاكم العسكرية**\n\nيوجد ثلاثة أنواع من المحاكم العسكرية بموجب (UCMJ):\n\n1. **المحكمة العسكرية الموجزة** — قاضٍ ضابط واحد، للجرائم البسيطة، والحد الأقصى شهر واحد حبس\n2. **المحكمة العسكرية الخاصة** — قاضٍ عسكري + هيئة (أو قاضٍ منفرد)، للجرائم المتوسطة، والحد الأقصى سنة واحدة حبس\n3. **المحكمة العسكرية العامة** — للأشد خطورة، وتتطلب جلسة تمهيدية (المادة 32)، ويمكنها فرض أي عقوبة مصرح بها بما في ذلك الإعدام لبعض الجرائم\n\nللمتهم الحق في محامٍ عسكري دون تكلفة، أو محامٍ مدني على نفقته الخاصة.`,

  'awol': `**الغياب دون إذن (AWOL) — المادة 86**\n\nتغطي المادة 86 حالات الغياب غير المصرح به:\n\n• **عدم الحضور** — عدم التواجد في مكان الواجب المحدد\n• **مغادرة مكان الواجب** — مغادرة الواجب دون إذن\n• **الغياب دون إذن (AWOL)** — الغياب غير المصرح به عن الوحدة/التنظيم\n• **الفرار (المادة 85)** — الغياب بنية البقاء بعيدًا بشكل دائم أو لتجنب واجب خطير\n\nتعتمد العقوبة على مدة الغياب: أقل من 3 أيام، 3–30 يومًا، وأكثر من 30 يومًا مع تصاعد في شدة العقوبات.`,

  'rights': `**الحقوق القانونية لأفراد الخدمة**\n\n• **حقوق المادة 31** — المعادل العسكري لتحذير ميراندا؛ يجب إبلاغها قبل الاستجواب أثناء الاحتجاز\n• الحق في التزام الصمت\n• الحق في محامٍ عسكري (مجاني) أو مدني (على النفقة الخاصة)\n• الحق في رفض المادة 15 والمطالبة بمحاكمة عسكرية\n• الحق في استئناف العقوبات\n• الحماية بموجب قانون حماية المبلغين العسكريين\n• إمكانية اللجوء إلى المفتش العام لتقديم الشكاوى\n• الحق في تقديم دفوع أو أعذار أو طلبات تخفيف`,

  // Optional: Arabic triggers too
  'المادة 15': `**المادة 15 — العقوبة غير القضائية (NJP)**\n\nتتيح المادة 15 من قانون القضاء العسكري الموحد (UCMJ) للقادة فرض إجراءات تأديبية دون محكمة عسكرية. النقاط الرئيسية:\n\n• يمكن لأي ضابط قائد فرضها\n• يحق للمتهم رفضها والمطالبة بمحاكمة عسكرية (باستثناء الحالات على متن سفينة)\n• تشمل العقوبات المحتملة: خفض الرتبة، اقتطاع من الراتب، مهام إضافية، تقييد، وحجز إصلاحي\n• يجب أن تكون العقوبة متناسبة مع المخالفة ورتبة المتهم\n• يمكن للفرد الاستئناف خلال 5 أيام من فرض العقوبة`,
  'حقوقي': `**الحقوق القانونية لأفراد الخدمة**\n\n• **حقوق المادة 31** — المعادل العسكري لتحذير ميراندا؛ يجب إبلاغها قبل الاستجواب أثناء الاحتجاز\n• الحق في التزام الصمت\n• الحق في محامٍ عسكري (مجاني) أو مدني (على النفقة الخاصة)\n• الحق في رفض المادة 15 والمطالبة بمحاكمة عسكرية\n• الحق في استئناف العقوبات\n• الحماية بموجب قانون حماية المبلغين العسكريين\n• إمكانية اللجوء إلى المفتش العام لتقديم الشكاوى\n• الحق في تقديم دفوع أو أعذار أو طلبات تخفيف`,
};

@Component({
  selector: 'app-chatbot',
  imports: [FormsModule],
  templateUrl: './chatbot.component.html',
  styleUrl: './chatbot.component.scss',
})
export class ChatbotComponent {
  messagesContainer = viewChild<ElementRef>('messagesContainer');

  messages = signal<ChatMessage[]>([]);
  userInput = '';
  isTyping = signal(false);

  quickTopics = [
    { icon: '📋', label: 'المادة 15 (العقوبة غير القضائية)', query: 'ما هي المادة 15؟' },
    { icon: '⚠️', label: 'المادة 92 (عدم إطاعة الأوامر)', query: 'ما هي المادة 92؟' },
    { icon: '📜', label: 'المادة 134 (المادة العامة)', query: 'ما هي المادة 134؟' },
    { icon: '⚖️', label: 'أنواع المحاكم العسكرية', query: 'اشرح إجراءات المحكمة العسكرية' },
    { icon: '🚫', label: 'الغياب دون إذن / الفرار', query: 'ما هي قواعد الغياب دون إذن؟' },
    { icon: '🛡️', label: 'حقوق أفراد الخدمة', query: 'ما هي حقوقي كأحد أفراد الخدمة؟' },
  ];

  constructor(private llmService: LlmService) {}

  onEnter(event: Event) {
    event.preventDefault();
    void this.sendMessage();
  }

  askQuestion(question: string) {
    this.userInput = question;
    void this.sendMessage();
  }

  async sendMessage() {
    const text = this.userInput.trim();
    if (!text) return;

    const userMsg: ChatMessage = { role: 'user', content: text, timestamp: new Date() };
    this.messages.update(msgs => [...msgs, userMsg]);
    this.userInput = '';
    this.scrollToBottom();

    const ruleResponse = this.getRuleResponse(text);
    if (ruleResponse) {
      const botMsg: ChatMessage = { role: 'bot', content: ruleResponse, timestamp: new Date() };
      this.messages.update(msgs => [...msgs, botMsg]);
      this.scrollToBottom();
      return;
    }

    this.isTyping.set(true);
    try {
      const response = await this.llmService.generateResponse(text);
      const botMsg: ChatMessage = { role: 'bot', content: response, timestamp: new Date() };
      this.messages.update(msgs => [...msgs, botMsg]);
    } finally {
      this.isTyping.set(false);
      this.scrollToBottom();
    }
  }

  clearChat() {
    this.messages.set([]);
  }

  formatMessage(content: string): string {
    return content
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\n/g, '<br>')
      .replace(/• /g, '&bull; ');
  }

  formatTime(date: Date): string {
    // يمكنك تخصيص محليّة الوقت للعربية إن رغبت:
    // return date.toLocaleTimeString('ar', { hour: '2-digit', minute: '2-digit' });
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  private getRuleResponse(input: string): string | null {
    const lower = input.toLowerCase();

    for (const [key, value] of Object.entries(LEGAL_RESPONSES)) {
      if (lower.includes(key) || input.includes(key)) {
        return value;
      }
    }
    return null;
  }

  private scrollToBottom() {
    setTimeout(() => {
      const container = this.messagesContainer()?.nativeElement;
      if (container) {
        container.scrollTop = container.scrollHeight;
      }
    }, 50);
  }

}