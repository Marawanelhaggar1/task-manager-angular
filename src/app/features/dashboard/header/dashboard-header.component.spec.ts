import { ComponentFixture, TestBed } from "@angular/core/testing";
import { vi } from "vitest";
import { DashboardHeaderComponent } from "./dashboard-header.component";

describe("DashboardHeaderComponent", () => {
  let fixture: ComponentFixture<DashboardHeaderComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DashboardHeaderComponent],
    }).compileComponents();
    fixture = TestBed.createComponent(DashboardHeaderComponent);
  });

  it("renders the search input value and emits search changes", () => {
    const searchSpy = vi.fn();
    fixture.componentInstance.searchChange.subscribe(searchSpy);
    fixture.componentRef.setInput("search", "launch");
    fixture.detectChanges();
    const input = fixture.nativeElement.querySelector("input");
    expect(input.value).toBe("launch");
    input.value = "review";
    input.dispatchEvent(new Event("input"));
    expect(searchSpy).toHaveBeenCalledWith("review");
  });
});
