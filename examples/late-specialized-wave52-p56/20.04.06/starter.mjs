export function config(){return 'resource "terraform_data" "intended" { input = "fixture" }\nresource "terraform_data" "unexpected" { input = "extra" }\n'}
