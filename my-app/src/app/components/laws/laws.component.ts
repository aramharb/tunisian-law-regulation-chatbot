import { Component, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

interface LawArticle {
  "باب": string | null;
  "قسم": string | null;
  "فصل": string;
  "النص القانوني": string;
  "تفسير_الباب": string | null;
  "تفسير_القسم": string | null;
}

@Component({
  selector: 'app-laws',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './laws.component.html',
  styleUrls: ['./laws.component.scss']
})
export class LawsComponent implements OnInit {
  laws = signal<LawArticle[]>([]);
  searchQuery = signal('');
  selectedBab = signal<string | null>(null);

  babs = computed(() => {
    const allBabs = this.laws().map(l => l['باب']).filter(b => b !== null) as string[];
    // return unique babs
    return Array.from(new Set(allBabs));
  });

  filteredLaws = computed(() => {
    let filtered = this.laws();
    const query = this.searchQuery().toLowerCase().trim();
    const bab = this.selectedBab();

    if (bab) {
      filtered = filtered.filter(l => l['باب'] === bab);
    }
    
    if (query) {
      filtered = filtered.filter(l => 
        (l['فصل'] && l['فصل'].toLowerCase().includes(query)) ||
        (l['النص القانوني'] && l['النص القانوني'].toLowerCase().includes(query)) ||
        (l['تفسير_الباب'] && l['تفسير_الباب'].toLowerCase().includes(query)) ||
        (l['تفسير_القسم'] && l['تفسير_القسم'].toLowerCase().includes(query))
      );
    }

    return filtered;
  });

  async ngOnInit() {
    try {
      const response = await fetch('laws.json');
      if (response.ok) {
        const data = await response.json();
        this.laws.set(data);
      } else {
        console.error('Failed to fetch laws.json', response.statusText);
      }
    } catch (e) {
      console.error('Error fetching laws.json', e);
    }
  }

  setBab(bab: string | null) {
    this.selectedBab.set(bab);
  }
}