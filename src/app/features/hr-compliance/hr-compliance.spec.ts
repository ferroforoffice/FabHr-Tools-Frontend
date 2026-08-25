import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HrCompliance } from './hr-compliance';

describe('HrCompliance', () => {
  let component: HrCompliance;
  let fixture: ComponentFixture<HrCompliance>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HrCompliance],
    }).compileComponents();

    fixture = TestBed.createComponent(HrCompliance);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
