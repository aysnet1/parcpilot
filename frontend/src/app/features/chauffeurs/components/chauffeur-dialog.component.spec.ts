import { TestBed } from '@angular/core/testing';
import { AuthService } from '@core/auth/auth.service';
import { vi } from 'vitest';
import { ChauffeurDialogComponent } from './chauffeur-dialog.component';

describe('ChauffeurDialogComponent', () => {
  it('rejects invalid CIN, preserves leading zeroes and sends no credentials on edit', () => {
    TestBed.configureTestingModule({
      providers: [{ provide: AuthService, useValue: { userRole: () => 'SUPER_ADMIN' } }],
    });
    const fixture = TestBed.createComponent(ChauffeurDialogComponent);
    const driver = {
      id: 1, prenom: 'Amine', nom: 'Ben Salem', cin: '123', email: 'a@example.com', disponible: false,
    };
    fixture.componentRef.setInput('action', { mode: 'edit', driver });
    const element: HTMLElement = fixture.nativeElement;
    element.querySelector('dialog')!.showModal = vi.fn();
    const save = vi.fn();
    fixture.componentInstance.save.subscribe(save);
    fixture.detectChanges();
    const form = element.querySelector('form')!;
    form.dispatchEvent(new Event('submit'));
    expect(save).not.toHaveBeenCalled();
    const cin = element.querySelector<HTMLInputElement>('[formControlName="cin"]')!;
    cin.value = '01234567';
    cin.dispatchEvent(new Event('input'));
    form.dispatchEvent(new Event('submit'));
    expect(save).toHaveBeenCalledWith({
      nom: driver.nom, prenom: driver.prenom, email: driver.email, cin: '01234567',
      grade: '', fonction: '', disponible: false,
    });
    expect(element.querySelector('input[type="password"]')).toBeNull();
  });
});
