class RuleMcp < Formula
  desc "MCP server for the rule-mcp-* skill ecosystem"
  homepage "https://github.com/pixu1980/rule-mcp"
  url "https://github.com/pixu1980/rule-mcp/releases/download/v0.7.1/rule-mcp-0.7.1.tgz"
  sha256 "6b6c2fd469a8486089e03d3798ca067c4a9f090d2ad693dd89fac2457f396b00"
  license "MIT"
  version "0.7.1"

  depends_on "node@24"
  depends_on "pnpm"

  def install
    libexec.install Dir["*"]
    cd libexec do
      system "pnpm", "install", "--frozen-lockfile"
    end
    (bin / "rule-mcp").write <<~SH
      #!/bin/sh
      exec "#{Formula["node@24"].opt_bin}/node" "#{libexec}/bin/rule-mcp.js" "$@"
    SH
  end

  def caveats
    <<~EOS
      Run `rule-mcp install --agent all` to configure your coding agents.
      RuleMCP needs Node 24 or newer and writes its state under `~/.rule-mcp/`.
    EOS
  end
end
