# WAsmC v0.0.37

Resident Memory discovery lists Core, Component, and Browser SDK delivery
profiles together. A package search for `mcpgit-resident-memory-browser`
uses the Browser SDK selected by the release. The Browser SDK package is
`mcpgit-resident-memory-browser@0.2.0` and exposes
`mcpgit:resident-memory@0.1.0` as its WIT contract.

The Core and Component packages remain at 0.2.0 and use
`mcpgit:resident-memory@0.2.0`. Use the delivery manifest to select the
correct binary or browser ES module.
