import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { OurInfoComponent } from './our-info.component';

describe('OurInfoComponent', () => {
  let component: OurInfoComponent;
  let fixture: ComponentFixture<OurInfoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OurInfoComponent],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(OurInfoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
