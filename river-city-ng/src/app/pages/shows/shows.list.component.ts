import { Component, OnInit } from '@angular/core';
import { CommonModule, NgForOf, NgTemplateOutlet } from '@angular/common';
import { RouterLink } from "@angular/router";
import { ShowService } from '../../services/show.service';
import { Show } from '../../models/show';

@Component({
  selector: 'app-shows-list',
  imports: [CommonModule, NgForOf, NgTemplateOutlet, RouterLink],
  templateUrl: './shows.list.component.html',
  styleUrl: './shows.list.component.scss'
})

export class ShowsListComponent  implements OnInit
{
    upcomingShows: Show[] = [];
    pastShows: Show[] = [];
    errorMessage: string = '';
    loading: boolean = true;

    constructor(private showSvc: ShowService) {}

    ngOnInit(): void
    {
        this.showSvc.getShows().subscribe({
            next: shows => { this.splitShows(shows); this.loading = false; },
            error: error => { this.errorMessage = error.message; this.loading = false; }
        });
    }

    // A show is "upcoming" through the end of its date; both lists sort oldest -> newest.
    private splitShows(shows: Show[]): void
    {
        const now = new Date();
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();

        const sorted = [...shows].sort((a, b) => this.dayOf(a.date) - this.dayOf(b.date));
        this.upcomingShows = sorted.filter(s => this.dayOf(s.date) >= today);
        this.pastShows = sorted.filter(s => this.dayOf(s.date) < today);
    }

    // Local midnight of the show's calendar date (avoids UTC shifting date-only strings).
    private dayOf(date: string): number
    {
        const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(date);
        if (m) { return new Date(+m[1], +m[2] - 1, +m[3]).getTime(); }
        const d = new Date(date);
        return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
    }
}
