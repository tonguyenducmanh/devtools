import utility from "@/common/TMUtility.js";
import TMAutomation from "@/common/automation/TMAutomation.js";
import { appState } from "@/stores/TMAppState.js";

class TMAppStartup {
  constructor() {}

  /**
   * Phương thức khởi tạo ứng dụng
   */
  async initialize() {
    let userSetting = await utility.getUserSettings();
    utility.userSettings = userSetting;
    // tdmanh1 31/12/2026 nạp độ rộng sidebar và subsidebar user đã kéo lần trước
    appState.sidebarWidth = userSetting["sidebarWidth"];
    appState.subSidebarWidth = userSetting["subSidebarWidth"];
    let setConfig = TMAutomation.setGlobalInfoBeforeRequest({
      agentURL: userSetting["agentURL"],
    });

    utility.setTheme(userSetting["theme"]);
    utility.setAppFont(userSetting["appFont"]);
    // đảm bảo rằng __env là một đối tượng bất biến
    utility.freezeDeepObject(window.__env);
    document.title = `${utility.defaultTitleApp()} - ${utility.getAuthorApp()}`;
  }
}

export default new TMAppStartup();
