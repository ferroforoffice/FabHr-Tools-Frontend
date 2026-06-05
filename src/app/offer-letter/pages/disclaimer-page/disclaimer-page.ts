import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';

const DISCLAIMER_ACCEPTED_KEY = 'offerDisclaimerAccepted';

@Component({
  selector: 'app-disclaimer-page',
  imports: [],
  templateUrl: './disclaimer-page.html',
  styleUrl: './disclaimer-page.scss',
})
export class DisclaimerPage implements OnInit {
  acknowledged = false;

  constructor(private router: Router) {}

  ngOnInit(): void {
    if (sessionStorage.getItem(DISCLAIMER_ACCEPTED_KEY) === 'true') {
      void this.router.navigate(['/welcome'], { replaceUrl: true });
    }
  }

  onAckChange(ev: Event): void {
    const input = ev.target as HTMLInputElement;
    this.acknowledged = input.checked;
  }

  continueToApp(): void {
    if (!this.acknowledged) {
      return;
    }
    sessionStorage.setItem(DISCLAIMER_ACCEPTED_KEY, 'true');
    void this.router.navigate(['/welcome']);
  }
}
