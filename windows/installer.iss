; Makes Photu-Setup.exe. Usage: ISCC /DApp=<assembled app folder> /O<output folder> installer.iss
; It installs for the current user only, so it needs no administrator password.

#ifndef App
  #error Pass the assembled app folder with /DApp=
#endif

[Setup]
AppId={{6E1D3C0B-6F0C-4D5B-9C53-2B7A5D1E8F41}
AppName=Photu
AppVersion=4.0.1
AppVerName=Photu
VersionInfoVersion=4.0.1.0
AppPublisherURL=https://github.com/12thpass-engineer/photu
DefaultDirName={autopf}\Photu
DisableProgramGroupPage=yes
PrivilegesRequired=lowest
ArchitecturesAllowed=x64compatible
ArchitecturesInstallIn64BitMode=x64compatible
MinVersion=10.0.18362
; the name Photu.exe holds while it runs
AppMutex=ImmichForWindows
OutputBaseFilename=Photu-Setup
SetupIconFile=..\web\static\favicon.ico
UninstallDisplayIcon={app}\Photu.exe
LicenseFile=..\LICENSE
WizardStyle=modern
WizardImageFile=images\installer-side.bmp
WizardSmallImageFile=images\installer-corner.bmp
DisableWelcomePage=no
Compression=lzma2/normal
SolidCompression=yes
LZMANumBlockThreads=4

[Tasks]
Name: desktopicon; Description: "Put Photu on the desktop"; Flags: unchecked

[InstallDelete]
; files an older version had and this one does not
Type: filesandordirs; Name: "{app}\server"
Type: filesandordirs; Name: "{app}\build"
Type: filesandordirs; Name: "{app}\runtime"
Type: filesandordirs; Name: "{app}\ui"
Type: filesandordirs; Name: "{app}\postgres"
; the name before it was Photu
Type: files; Name: "{app}\Immich.exe"
Type: files; Name: "{app}\Immich.exe.config"
Type: files; Name: "{autoprograms}\Immich.lnk"
Type: files; Name: "{autodesktop}\Immich.lnk"

[Files]
Source: "{#App}\*"; DestDir: "{app}"; Flags: ignoreversion recursesubdirs createallsubdirs

[Icons]
Name: "{autoprograms}\Photu"; Filename: "{app}\Photu.exe"
Name: "{autodesktop}\Photu"; Filename: "{app}\Photu.exe"; Tasks: desktopicon

[Registry]
; the startup entry, which the app itself adds if the user asks for it
Root: HKCU; Subkey: "Software\Microsoft\Windows\CurrentVersion\Run"; ValueType: none; ValueName: "Immich"; Flags: uninsdeletevalue dontcreatekey
Root: HKCU; Subkey: "Software\Microsoft\Windows\CurrentVersion\Run"; ValueType: none; ValueName: "Photu"; Flags: uninsdeletevalue dontcreatekey

[Run]
Filename: "{app}\Photu.exe"; Description: "Open Photu"; Flags: nowait postinstall skipifsilent
; the same addresses as in host\Links.cs
Filename: "https://www.youtube.com/channel/UCo1Ta7sBUs5FEEVvR397ylA"; Description: "Follow 12thPass Engineer on YouTube"; Flags: shellexec nowait postinstall skipifsilent unchecked
Filename: "https://www.instagram.com/12thpass_engineer/"; Description: "Follow on Instagram"; Flags: shellexec nowait postinstall skipifsilent unchecked
Filename: "https://whatsapp.com/channel/0029VbCWIHw5Ui2XRRfOIW2v"; Description: "Join the WhatsApp channel"; Flags: shellexec nowait postinstall skipifsilent unchecked
Filename: "https://github.com/12thpass-engineer"; Description: "See 12thPass Engineer on GitHub"; Flags: shellexec nowait postinstall skipifsilent unchecked

[Messages]
InstallingLabel=Photu is being installed. This can take a few minutes, because your antivirus checks every file.
ConfirmUninstall=Remove Photu from this PC?%n%nYour photos and Photu's database stay where they are.
