import { TestBed } from '@angular/core/testing';

import { OfferLetter } from './offer-letter';

describe('OfferLetter', () => {
  let service: OfferLetter;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(OfferLetter);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
