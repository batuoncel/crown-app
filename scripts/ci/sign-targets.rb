# Switches every app target in the generated Xcode project (the app)
# to manual signing with the CI distribution certificate and the matching App Store profile,
# and sets the build number on each target.
#
#   ruby sign-targets.rb <project.xcodeproj> <profiles.json> <team id> <build number>
require 'json'
require 'xcodeproj'

project_path, profiles_path, team, build = ARGV
profiles = JSON.parse(File.read(profiles_path))
project = Xcodeproj::Project.open(project_path)
signed = []

project.native_targets.each do |target|
  target.build_configurations.each do |config|
    bundle = config.build_settings['PRODUCT_BUNDLE_IDENTIFIER']
    next unless bundle && profiles[bundle]

    s = config.build_settings
    s['CODE_SIGN_STYLE'] = 'Manual'
    s['DEVELOPMENT_TEAM'] = team
    s['CODE_SIGN_IDENTITY'] = 'Apple Distribution'
    s['CODE_SIGN_IDENTITY[sdk=iphoneos*]'] = 'Apple Distribution'
    s['PROVISIONING_PROFILE_SPECIFIER'] = profiles[bundle]['name']
    s['PROVISIONING_PROFILE'] = profiles[bundle]['uuid']
    s['CURRENT_PROJECT_VERSION'] = build
    signed << "#{target.name} (#{config.name}): #{bundle}"
  end
end

missing = profiles.keys.reject { |b| signed.any? { |l| l.end_with?(": #{b}") } }
abort("No target uses #{missing.join(', ')}") unless missing.empty?
project.save
puts signed
