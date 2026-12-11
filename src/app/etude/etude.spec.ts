import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Etude } from './etude';

describe('Etude', () => {
  let component: Etude;
  let fixture: ComponentFixture<Etude>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Etude]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Etude);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
