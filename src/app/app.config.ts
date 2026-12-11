import { ApplicationConfig, provideBrowserGlobalErrorListeners, provideZoneChangeDetection } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { provideRouter, withComponentInputBinding, withInMemoryScrolling } from '@angular/router';
import {
  provideLucideIcons, LucideLayoutDashboard, LucideUsers, LucideBuilding2, LucideCalendarDays,
  LucideWallet, LucideSettings, LucideBell, LucideLogOut, LucidePlus, LucideTrendingUp, LucideUserPlus,
  LucideClock, LucideSearch, LucideArrowUpRight, LucideDownload, LucideLaptop, LucideArrowLeft,
  LucideBriefcaseBusiness, LucideCircleCheckBig, LucideClock3, LucideFileText, LucideMail, LucideMapPin,
  LucidePencil, LucidePhone, LucideUserRound, LucideUserRoundX, LucideCalendarCheck, LucideCalendarClock,
  LucideCheck, LucideSun, LucideX, LucideBanknote, LucideShieldCheck, LucideLockKeyhole, LucideShieldX,
  LucidePackage, LucideFlaskConical, LucideChartColumn, LucideArchive, LucideWarehouse, LucideTag,
  LucideScale, LucideFactory, LucideHandshake, LucideIdCard, LucideSlidersHorizontal, LucideUsersRound,
  LucideInfo, LucideHeadset, LucideDatabase, LucideBellRing, LucideAppWindow, LucideGitBranch,
  LucideCircleHelp, LucideLayers, LucideEye, LucideEyeOff, LucideBoxes, LucideTrash2,
  LucideMenu,
} from '@lucide/angular';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideHttpClient(),
    provideRouter(routes, withComponentInputBinding(), withInMemoryScrolling({ scrollPositionRestoration: 'top' })),
    provideLucideIcons(
      LucideLayoutDashboard, LucideUsers, LucideBuilding2, LucideCalendarDays, LucideWallet,
      LucideSettings, LucideBell, LucideLogOut, LucidePlus, LucideTrendingUp, LucideUserPlus,
      LucideClock, LucideSearch, LucideArrowUpRight, LucideDownload, LucideLaptop, LucideArrowLeft,
      LucideBriefcaseBusiness, LucideCircleCheckBig, LucideClock3, LucideFileText, LucideMail,
      LucideMapPin, LucidePencil, LucidePhone, LucideUserRound, LucideUserRoundX, LucideCalendarCheck,
      LucideCalendarClock, LucideCheck, LucideSun, LucideX, LucideBanknote, LucideShieldCheck,
      LucideLockKeyhole, LucideShieldX, LucidePackage, LucideFlaskConical, LucideChartColumn,
      LucideArchive, LucideWarehouse, LucideTag, LucideScale, LucideFactory, LucideHandshake,
      LucideIdCard, LucideSlidersHorizontal, LucideUsersRound, LucideInfo, LucideHeadset,
      LucideDatabase, LucideBellRing, LucideAppWindow, LucideGitBranch, LucideCircleHelp, LucideLayers,
      LucideEye, LucideEyeOff, LucideBoxes, LucideTrash2, LucideMenu,
    ),
  ],
};
